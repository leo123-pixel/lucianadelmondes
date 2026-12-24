# E14 Qualidade e lançamento verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at e2e2270
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `velocidade/velocidade.spec.ts` `every page scores 90 or more` | yes |
| C2 | `velocidade/velocidade.spec.ts` `every page paints the main content under 2500 ms` | yes |
| C3 | `velocidade/velocidade.spec.ts` `every page shifts at most 0.1`; `e2e/home.spec.ts` `the home hero stays in place when the fonts arrive` | yes |
| C4 | `velocidade/limites.test.ts` `names the page the measure and the value over the limit` e `uses the median of three runs` | yes |
| C5 | `scripts/logo-leve.test.mjs` `has at most 40 KB the proportion and the colours of the original`; `e2e/logo.spec.ts` `appears in the header the footer and the landing with no text logotype` | yes |
| C6 | `src/lib/consent/script.test.ts` `agrees with lerConsentimento in every case`; `e2e/cookies.spec.ts` `the notice is painted before the page scripts run` e `the notice never flashes for who already chose` | no - mostrar e esconder o aviso estão provados; "nada carrega antes do aceite" não é conferido por nenhum dos três |
| C7 | `src/lib/seo/dominio.test.ts` `is only the www address over https in production`; `velocidade/provisorio.spec.ts` `every public page is noindex nofollow` | yes |
| C8 | `src/lib/seo/metadados.test.ts` `robotsDoAmbiente indexes on the official domain`; `e2e/seo.spec.ts` `every public page is open to google on the official domain` e `landings booking links the design system and the not found page are noindex` | no - páginas, landings e link estão provados; o painel não está na lista de nenhum dos três |
| C9 | `src/lib/seo/indexacao.test.ts` `off the official domain allows reading and has no sitemap`; `velocidade/provisorio.spec.ts` `robots has no sitemap and blocks no public page` | yes |
| C10 | `scripts/conferir/percurso.test.mjs` `lists every item of the launch`; `scripts/conferir/regras.test.mjs` `finds a visible placeholder a forbidden term and a missing identification` | yes |
| C11 | `scripts/conferir/percurso.test.mjs` `refuses a missing or invalid address without any request` | yes |
| C12 | `scripts/conferir/percurso.test.mjs` `finishes the other items and exits 1` | yes |
| C13 | `scripts/conferir/percurso.test.mjs` `tries a silent page once more and fails it` | no - prova a segunda tentativa, não os 15 segundos: roda com `limite: 30` e aceita qualquer número na mensagem |
| C14 | `e2e/varredura.test.ts` `finds a term in the title the description the share texts and the structured data`; `e2e/pages.spec.ts` `no page tells google or the networks a forbidden term` | yes |
| C15 | `e2e/varredura.test.ts` `names a sitemap route it does not visit`; `e2e/pages.spec.ts` `the sweep visits every fixed route of the sitemap` | yes |
| C16 | `src/lib/compliance/forbidden-terms.test.ts` `findForbiddenTerms finds R $ with any space` | yes |
| C17 | `src/lib/compliance/forbidden-terms.test.ts` `findForbiddenTerms finds a term with an invisible character` | no - testa dentro da palavra e entre palavras em separado; com os dois no mesmo trecho a regra falha |
| C18 | `src/lib/compliance/forbidden-terms.test.ts` `findForbiddenTerms still accepts the allowed phrases and words` | no - só usa o hífen opcional (U+00AD); com U+200B ou U+2060 as palavras permitidas são recusadas |
| C19 | `scripts/conferir/percurso.test.mjs` `only sends GET and HEAD` | yes |
| C20 | `scripts/conferir/workflow.test.mjs` `runs once a day only with SITE_URL` | yes |
| C21 | `scripts/conferir/percurso.test.mjs` `says tudo certo and exits 0` | yes |
| C22 | `src/lib/compliance/documentos.test.ts` `has the seven steps with their images` | yes |
| C23 | `src/lib/compliance/documentos.test.ts` `has every item in order with who does it` | yes |
| C24 | `src/lib/compliance/documentos.test.ts` `puts migration 0028 first and tells how to go back` | yes |
| C25 | `src/lib/compliance/documentos.test.ts` `keeps the two locks unsigned` | yes |
| C26 | `src/lib/compliance/documentos.test.ts` `has every rule of the prd and an empty signature` | yes |
| C27 | `src/lib/compliance/documentos.test.ts` `carry no Dra no secret and no personal data` | yes |
| C28 | `scripts/conferir/percurso.test.mjs` `falls back to the fixed pages without a sitemap` | yes |
| C29 | `src/lib/seo/dominio.test.ts` `accepts the final slash and refuses the address without www` | yes |
| C30 | `src/lib/seo/dominio.test.ts` `ignores a test domain that is not localhost` | yes |
| C31 | `e2e/cookies.spec.ts` `without javascript the page shows and the notice stays hidden` | no - abre 3 rotas (`/`, `/lp/avaliacao-auditiva`, `/agendar`); a Test Coverage Matrix pede toda rota, com e sem JavaScript |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| Média. A trava 2 do checklist exige a aprovação de "os 3 artigos" para o site ir ao domínio oficial, mas a AD-050 (5) e o Out of Scope do spec dizem que, se eles atrasarem, o site sai sem eles | `docs/lancamento/checklist-lancamento.md:15` (e "O site não vai ao domínio oficial sem as duas", linha 7) contra `.specs/STATE.md:390` e `spec.md`, Out of Scope | Pedir a aprovação dos artigos que forem ao ar e dizer que, sem os textos, o site sai sem eles e os artigos de exemplo ficam fora do ar | 6e346fb - C25: a trava 2 diz que os artigos não seguram o lançamento, e o teste confere a frase |
| Média. Um termo proibido passa quando há um caractere invisível dentro dele e outro separando-o da palavra vizinha (LN-04, AC 4). A função lê o texto de dois jeitos, tudo removido ou tudo virando espaço, e nenhum acha a mistura | `src/lib/compliance/forbidden-terms.ts:61-64` e `:112-121`. Teste descartável: "Faça[U+200B]grá[U+200B]tis hoje", "É grá[U+200B]tis[U+200B]hoje", "Um teste[U+200B]grá[U+200B]tis" e a versão com U+2060 devolvem lista vazia | Aceitar um invisível opcional entre as letras do termo e tratá-lo como limite nas pontas; testar os dois casos no mesmo trecho | 6e346fb - C17: uma leitura só, em que cada caractere invisível pode juntar ou separar; casos com ele dentro e ao lado do termo |
| Baixa. As palavras e frases permitidas são recusadas quando têm espaço de largura zero ou U+2060 no meio (LN-04, AC 5): o painel e a varredura acusariam um texto correto | Mesma leitura com espaço. Teste descartável: "compre[U+200B]ender" e "compre[U+2060]ensão" devolvem `compre`; "promoção da sa[U+200B]úde" devolve `promoção`. O teste de C18 só usa U+00AD | Descartar da segunda leitura o termo que, na leitura sem o invisível, está dentro de palavra ou frase permitida; testar com U+200B e U+2060 | 6e346fb - C18: "compreender", "compreensão" e as frases permitidas aceitas com U+200B, U+2060 e U+FEFF |
| Média. Nenhum teste prende o limite de 15 segundos (LN-03, AC 4) | `scripts/conferir/percurso.test.mjs:57` usa `limite: 30` e a mensagem é conferida com `\d+ segundos`. Numa cópia fora do repositório, `LIMITE_MS = 1_000` em `scripts/conferir/percurso.mjs:15` deixou os 16 testes de `scripts/conferir` verdes | Afirmar que `LIMITE_MS` é 15000 e que é o valor usado quando ninguém passa `limite` | 6e346fb - C13: o teste confere que todo pedido usa 15.000 ms e a frase "15 segundos" |
| Baixa. O item "HTTPS" aprova um desvio para qualquer site com `https://`, mesmo que não seja o endereço conferido | `scripts/conferir/percurso.mjs:80`: só `startsWith("https://")`. Teste descartável: `http://` do domínio desviando para `https://outro-site.example/` mostrou "✓ HTTPS" | Exigir que o destino seja o mesmo domínio, com ou sem `www`, e testar o desvio para fora | 6e346fb - C10: o desvio precisa levar ao endereço conferido; teste novo com outro site |
| Baixa. A conferência não vê termo proibido partido por uma marca no meio da palavra, nem em `placeholder` ou `value` de campo e botão, embora a pessoa leia esses textos | `scripts/conferir/regras.mjs:20` e `:26`: `textoVisivel` troca toda marca por espaço e `textosDosAtributos` só lê `alt`, `title` e `aria-label`. Teste descartável: `grá<b>tis</b>`, `placeholder="grátis"` e `value="Compre já"` devolvem lista vazia; `[telefone]` num `placeholder` também não é marcador | Tirar as marcas de texto (`b`, `em`, `span`, `a`, `strong`) sem pôr espaço, ler também `placeholder` e `value`, e testar | 6e346fb - C10: termo partido por marca, `placeholder` e botão; teste novo |
| Baixa. As provas de C6 não conferem que nenhuma ferramenta carrega antes do aceite; o comportamento está certo | Nenhum dos três testes citados olha os pedidos. `e2e/medicao.spec.ts:61` prova isso e passou quando rodei, mas não está nas provas de C6 nem aparece em `proofs.md` | Somar `no request to the tools before the choice or with only the necessary` às provas de C6 | 6e346fb - C6: a prova de `e2e/medicao.spec.ts` entrou no check |
| Baixa. As provas de C8 não conferem o `noindex` do painel; o comportamento está certo | A lista de `e2e/seo.spec.ts:227-234` não tem `/admin`. `e2e/admin-acesso.spec.ts:200` prova isso e passou quando rodei, mas não está nas provas de C8 | Somar `every admin page has the noindex header and meta` às provas de C8, ou pôr `/admin/login` na lista | 6e346fb - C8: a prova de `e2e/admin-acesso.spec.ts` entrou no check |
| Baixa. Sem JavaScript, o teste de C31 abre 3 rotas e a matriz pede todas; o comportamento está certo | `e2e/cookies.spec.ts:551` percorre `PAGINAS` (linha 9). Um teste descartável abriu sem JavaScript todas as rotas de `SITE_PAGES` e `LANDING_PAGES`: título, conteúdo e identificação visíveis, aviso escondido | Percorrer `SITE_PAGES` e `LANDING_PAGES` no teste | 6e346fb - C31: o teste abre todas as rotas do sitemap e as landings |

Também sondado, sem achado: "R $" com U+3000, U+2007 e U+1680; termo com um invisível entre cada letra; domínio oficial com duas barras no fim, em maiúsculas, com porta ou com caminho (os três últimos ficam fechados ao Google); a conferência inteira contra o servidor local no papel do domínio oficial (32 páginas, só os marcadores reprovam); as 7 imagens do guia, só com nomes de exemplo; os rótulos de botões citados no guia, que existem no painel.
