# E3 Vitrine Beltone verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at 7e11330
**Verifier**: independent sub-agent (author != verifier)

Diff julgado: `d301b4a..7e11330` (o HEAD 2c33473 só acrescenta documentos). Rodei `pnpm test` (192 testes verdes) e `pnpm db:test` (22 verdes) no tree atual, e sondas próprias contra `pnpm build` + `pnpm start --port 3100` e o banco local. Toda linha mudada no banco foi restaurada (inclusive `updated_at`), leads e `rate_limits` de sonda foram apagados e o servidor foi parado.

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `supabase/tests/0002_catalogo.test.sql` `hearing_aid_models has no price or commercial column` | yes - regex de nomes de coluna comerciais sobre `information_schema` |
| C2 | `supabase/tests/0002_catalogo.test.sql` `a fourth featured model is rejected` | yes - update e insert recusados com 23514; regravar um dos 3 passa |
| C3 | `supabase/tests/0002_catalogo.test.sql` `anon reads only active models media and apps` | yes - como `anon`, compara slugs, foto e app exatos e a contagem de `model_apps` com modelo e app inativos misturados |
| C4 | `supabase/tests/0003_leads.test.sql` `anon can neither read nor insert leads` | yes - privilégios, RLS ligada e zero políticas; os dois `throws_ok` 42501 vizinhos reforçam |
| C5 | `supabase/tests/0005_seed.test.sql` `seed creates the eight PRD models and the three apps` | yes - nome, rótulo, resumo e "Indicado para" exatos, na ordem; conferi o texto com `captures/vitrine.png` |
| C6 | `src/lib/catalog/models.test.ts` `lists active models by sort order then name` | yes - empate de `sort_order` em ordem inversa e inativo com `sort_order` 0 |
| C7 | `captures/vitrine.running.png` | not judged here (screens sub-agent) |
| C8 | `e2e/vitrine.spec.ts` `vitrine shows one card per active model linking to its page` | yes - contagem, ordem dos nomes e `href` de cada cartão contra a API pública |
| C9 | `e2e/vitrine.spec.ts` `vitrine each chip filters the grid and marks itself current` | yes - nomes esperados pela regra do spec e `aria-current` único; no seed "Conectam ao celular" casa com os 8, a regra fina fica em `src/lib/catalog/filters.test.ts` |
| C10 | `e2e/vitrine.spec.ts` `vitrine todos shows every active model` | yes |
| C11 | `src/components/vitrine/grade-modelos.test.tsx` `shows the empty filter message with the link to all models` | yes - texto, `href` e ausência dos botões |
| C12 | `e2e/vitrine.spec.ts` `vitrine shows the indication notice under the grid` | yes - texto exato e posição abaixo do último cartão |
| C13 | `e2e/vitrine.spec.ts` `vitrine ends with the scheduling button` | yes - último filho de `main` |
| C14 | `src/components/vitrine/grade-modelos.test.tsx` `shows the unavailable message with scheduling and whatsapp buttons` | no - prova só o componente; nada falha se a página deixar de pegar o erro do catálogo ou não responder 200 (ver F1) |
| C15 | `captures/modelo.running.png` | not judged here (screens sub-agent) |
| C16 | `e2e/modelo.spec.ts` `model page answers 404 for an inactive or unknown slug` | yes - cria um modelo inativo, exige 404 e o H1 do 404, e 200 no ativo |
| C17 | `e2e/modelo.spec.ts` `model page shows the indication notice on every active model` | yes - percorre todos os ativos com texto exato |
| C18 | `e2e/modelo.spec.ts` `model page scheduling button carries the model slug` | yes - `href` exato |
| C19 | `e2e/modelo.spec.ts` `model page quero conhecer opens whatsapp with the model name` | yes - decodifica `text` do `wa.me` |
| C20 | `e2e/modelo.spec.ts` `model page floating whatsapp message names the model` | yes - um só botão, em todos os ativos |
| C21 | `e2e/modelo.spec.ts` `model page breadcrumb links inicio and aparelhos` | yes - os três níveis, dois links e o nome sem link com `aria-current` |
| C22 | `src/components/vitrine/ficha.test.tsx` `shows each field or a bracket marker` | yes - cinco linhas exatas com dado e com marcador |
| C23 | `src/lib/catalog/selection.test.ts` `other models puts featured first and leaves out the page model` | yes - destaque da página, sem destaque, catálogo pequeno e vazio |
| C24 | `src/components/vitrine/galeria.test.tsx` `shows each image with its alt or the labelled placeholder` | yes - cada foto pelo seu alt e o marcador com o nome |
| C25 | `src/components/vitrine/lead-form.test.tsx` `asks only for name whatsapp model and consent` | yes - papéis contados e a lista exata de `name` do formulário |
| C26 | `src/components/vitrine/lead-form.test.tsx` `comes filled with the page model` | yes - valor e texto exibido |
| C27 | `src/lib/leads/create-lead.test.ts` `saves every field with status novo and confirms` | yes - linha inteira com `toEqual`; os `utm_*` do endereço até o banco ficam provados por C34 |
| C28 | `src/lib/leads/create-lead.test.ts` `without consent saves nothing and asks for it` | no - prova o estado devolvido, não que a mensagem aparece ao lado da caixa (ver F2) |
| C29 | `src/lib/leads/validate.test.ts` `rejects bad names and whatsapp numbers by field` | no - limites 1/2/80/81, 9/12 dígitos e DDD 20 e 01 estão certos, mas "o erro ao lado do campo" não é afirmado (ver F2) |
| C30 | `src/lib/leads/create-lead.test.ts` `with the honeypot filled saves nothing and confirms` | yes - mesma confirmação, nada salvo, limite não tocado |
| C31 | `e2e/modelo.spec.ts` `lead form refuses the sixth send within an hour` | no - passa porque os 6 envios caem na mesma hora do relógio; a regra "mais de 5 em 1 hora" não vale na virada da hora e o teste não o vê (ver F3) |
| C32 | `src/lib/leads/create-lead.test.ts` `keeps one lead for the same whatsapp and model within a day` | yes para envios em sequência (23 h, outro modelo, 25 h); envios simultâneos criam linhas a mais (ver F4) |
| C33 | `src/lib/leads/create-lead.test.ts` `keeps the typed values when saving fails` | no - prova o estado com `values`, não que os campos voltam preenchidos na tela (ver F2) |
| C34 | `e2e/modelo.spec.ts` `lead form saves a lead without javascript` | yes - linha conferida com UTM, origem, caminho, status e versão do aceite |
| C35 | `e2e/vitrine.spec.ts` `vitrine apps section links to apps e acessorios` | yes |
| C36 | `e2e/apps.spec.ts` `apps page lists every active item with its compatible models` | yes - itens e links contra o banco, inclusive listas vazias |
| C37 | `e2e/apps.spec.ts` `apps page ends with the scheduling button` | yes |
| C38 | `e2e/landing-aparelhos.spec.ts` `landing aparelhos uses the landing layout` | yes - logo, `tel:`, nenhuma `navigation`, rodapé com um só link e WhatsApp |
| C39 | `src/lib/catalog/selection.test.ts` `landing models are the featured or the first three` | yes - 3, 1 e 0 destaques e catálogo vazio |
| C40 | `e2e/landing-aparelhos.spec.ts` `landing aparelhos saves leads with source lp_aparelhos` | yes - começa em "Ainda não sei", escolhe e confere a linha |
| C41 | `e2e/landing-aparelhos.spec.ts` `landing aparelhos links only to scheduling privacy phone and whatsapp` | yes - todo `a[href]` da página |
| C42 | `e2e/landing-aparelhos.spec.ts` `landing aparelhos last button goes to agendar` | yes |
| C43 | `e2e/pages.spec.ts` `no page contains a forbidden term or Dra` | no - "preço" só é pego quando vem com "R$" (ver F5) |
| C44 | `e2e/pages.spec.ts` `every page shows the identification line` | yes - todas as rotas do épico; conferi também o 404 de modelo |
| C45 | `e2e/pages.spec.ts` `every phone is a tel link in international format` | yes - exige ao menos um telefone por página; conferi também o 404 de modelo |
| C46 | `e2e/pages.spec.ts` `no first person outside the founder section` | yes - a exclusão `[data-voz-visitante]` só cobre os botões do visitante |
| C47 | `e2e/pages.spec.ts` `no horizontal overflow at 320px at both font scales` | yes - confere a raiz em 16 e 18 px; conferi também a vitrine filtrada |
| C48 | `e2e/pages.spec.ts` `every page passes axe` | yes - 1440 e 390 px; conferi também a vitrine filtrada e o 404 de modelo |
| C49 | `src/components/vitrine/grade-modelos.test.tsx` `with no active model hides the link to all models` | yes - sem o link e com os dois botões; na sonda com todos inativos a página real faz o mesmo |
| C50 | `src/components/vitrine/outros-modelos.test.tsx` `renders nothing without other models` | yes |
| C51 | `e2e/vitrine.spec.ts` `vitrine filters work without javascript` | yes |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| F1 (C14) O teste de AP-02 AC 8 está na camada do componente; a parte "a vitrine pega a falha do catálogo e responde 200" não tem teste, e a matriz pede e2e para páginas | `grade-modelos.test.tsx` renderiza `<GradeModelos indisponivel />` direto; nada exercita o `try/catch` de `Catalogo` em `src/app/(site)/aparelhos-auditivos/page.tsx`. Sonda: com `revoke select on hearing_aid_models from anon` a vitrine respondeu 200 com a mensagem e os dois botões, então o código está certo e só a prova é frouxa | Um teste de página (e2e que derruba a leitura do `anon` e restaura no `finally`, ou unit que chama o componente da página com `listActiveModels` falhando) que afirma status 200, a mensagem e os dois botões || 0e90bf0 |
| F2 (C28, C29, C33) Os testes nomeados param no estado devolvido por `createLead`/`validateLead`; nada neles falha se a tela não mostrar o erro ao lado do campo ou não devolver o que foi digitado | O que a tela faz está em outros testes, fora das provas: `lead-form.test.tsx` `shows the field errors and keeps what was typed` (só o erro do aceite) e `shows the send error and keeps what was typed`; o erro de nome e de WhatsApp ao lado do campo não tem teste no formulário. Sonda sem JavaScript: WhatsApp com DDD 20 voltou com o erro em `aria-describedby` do campo e os valores mantidos, então o código está certo | Apontar C28 e C33 também para os testes do `lead-form`, e acrescentar em `lead-form.test.tsx` um caso com erro de nome e de WhatsApp que afirma a descrição acessível de cada campo (prova de C29 na tela) || 0e90bf0 |
| F3 (C31) O limite é de janela fixa na hora do relógio: um IP que envia 5 às 10h59 envia mais 5 às 11h00, 10 leads em dois minutos, e AP-04 AC 7 diz "mais de 5 em 1 hora"; o e2e também falha se rodar cruzando a hora cheia | Sonda em transação desfeita: linha `lead:probe` com 5 na janela anterior e 6 chamadas a `hit_rate_limit('lead:probe', 3600, 5)` na atual devolveram `f,f,f,f,f,t`. `0004_rate_limits.sql` calcula `floor(epoch / window) * window` | Decidir com o usuário: janela deslizante (contar os toques da última hora, por exemplo guardando instantes ou somando a janela atual com a anterior ponderada) ou registrar no spec, como novo critério, que o limite é por hora cheia (AD-008). Em qualquer caso, um pgTAP com toques na janela anterior que afirma o comportamento escolhido || 0e90bf0 |
| F4 (AP-04 AC 8, sem check) Envios simultâneos do mesmo WhatsApp com o mesmo modelo gravam várias linhas: `existsSince` e `insert` são duas idas ao banco sem trava nem restrição | Sonda: 4 contextos sem JavaScript enviando `67988776655` para o Beltone Serene ao mesmo tempo gravaram 4 leads (apagados depois). O teste de C32 usa um repositório em memória e envios em sequência | Tornar a checagem e o insert atômicos no banco (função `security definer` com `pg_advisory_xact_lock` por WhatsApp e modelo, chamada pelo service role) e um teste que dispara envios em paralelo e conta 1 linha || 0e90bf0 |
| F5 (C43) A varredura de "preço" depende só de "R$" na lista proibida: "Preço: 3.990 reais", "a partir de 4.500,00", "em 12x sem juros" e "US$ 2.000" passam, e AP-07 AC 1 pede "nenhum preço"; o CLAUDE.md lista "preço" entre os proibidos e `forbidden-terms.ts` não tem | `findForbiddenTerms` sobre esses quatro textos devolveu `[]`; só "R$ 3.990" foi pego | Acrescentar ao teste de C43 (ou a um detector de preço em `src/lib/compliance`) padrões para "preço", valor com "reais" ou moeda, centavos e "Nx", com teste unitário dos exemplos acima e dos que devem passar || 0e90bf0 |
| F6 (RF-01, Q32, sem check) Na página do modelo com o catálogo fora do ar não há WhatsApp flutuante: o do layout some em todo caminho de modelo (`isModelPath`) e o estado `Indisponivel` não desenha o seu | Sonda com a leitura do `anon` revogada: `/aparelhos-auditivos/beltone-serene` respondeu 200 com `[data-whatsapp]` contado 0 (a vitrine no mesmo estado tinha 1). O link "Falar no WhatsApp" da grade continua lá | Renderizar `WhatsAppButton` com a mensagem padrão dentro de `Indisponivel` em `src/app/(site)/aparelhos-auditivos/[modelo]/page.tsx` e cobrir com o mesmo teste de F1 || 0e90bf0 |
