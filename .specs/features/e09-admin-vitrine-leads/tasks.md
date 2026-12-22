# E9 Admin: vitrine e leads (mínimo da Etapa 1) Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier, the screens sub-agent, the gate).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---


**Spec**: `.specs/features/e09-admin-vitrine-leads/spec.md`
**Design**: `.specs/features/e09-admin-vitrine-leads/design.md`
**Status**: Approved
**Approved**: 2026-12-22 - user: "Aprovar as 17 tarefas" (resposta a "Você aprova o desenho técnico e as 17 tarefas do E9, para eu executar aqui, uma por vez?", recebida por outra sessão do usuário, com as palavras dele copiadas pelo servidor)
**Build**: `pnpm build; pnpm typecheck; pnpm lint`
**Run unit**: `pnpm exec vitest run src/lib/admin src/lib/catalog src/components/admin --reporter=verbose`
**Run db**: `pnpm db:test`
**Run e2e**: `pnpm exec playwright test e2e/admin-leads.spec.ts --project=chromium --reporter=list && pnpm exec playwright test e2e/admin-vitrine.spec.ts --project=vitrine-admin --no-deps --reporter=list`

Nada de deploy nem banco remoto. As migrations vão de 0031 a 0032, depois das do E8.

---

## Test Coverage Matrix

> Generated from project guidelines and spec - confirm before Execute. Guidelines found: `CLAUDE.md`, `tasks.md` do E7 e do E8.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Migrations (fotos, `save_model`) | pgTAP | Toda recusa e todo aceite, por papel; transação inteira ou nada | `supabase/tests/*.sql` | `pnpm db:test` |
| Regras puras (modelo, termos, foto, leads) | unit (relógio fixo, imagens reais pequenas) | Todos os ramos, um teste por critério, casos de borda | `src/lib/admin/**/*.test.ts`, `src/lib/catalog/*.test.ts` | `pnpm test` |
| Ações do painel | unit (dependências simuladas) | Mensagens, recusas, Storage e banco fora | `src/lib/admin/**/*.test.ts` | `pnpm test` |
| Componentes e páginas | unit (Testing Library) | O que a tela mostra, com os erros no formulário renderizado | `src/components/admin/**/*.test.tsx` | `pnpm test` |
| Fluxos reais com banco, Storage e site | e2e com axe | Cada história na página real, com e sem JavaScript | `e2e/admin-vitrine.spec.ts`, `e2e/admin-leads.spec.ts` | `pnpm test:e2e` |

## Gate Check Commands

| Gate Level | When to Use | Command |
| --- | --- | --- |
| Quick | Tarefas só com testes unitários | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test` |
| Full | Tarefa com banco ou e2e | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e` |

---

## Execution Plan

### Phase 1: Banco e regras

```
T1
T1 → T2
T2 → T3
T3 → T4
T4 → T5
T5 → T6
```

### Phase 2: Vitrine

```
T5 → T7
T3 → T8
T7 → T8
T2 → T9
T8 → T9
T1 → T10
T9 → T10
T4 → T11
T10 → T11
T11 → T12
```

### Phase 3: Leads

```
T6 → T13
T7 → T13
```

### Phase 4: Navegador

```
T10 → T14
T12 → T15
T14 → T15
T13 → T16
T15 → T17
T16 → T17
```

---

## Task Breakdown

### T1: Fotos conferidas no banco

**What**: Migration com os triggers: modelo sem foto não ativa, até 8 fotos por modelo, a última foto de um modelo ativo não sai; valem para todo papel, menos `service_role` e `postgres`. O teste 0016 ganha uma segunda foto no modelo ativo, porque a regra nova barra apagar a única; a matriz esperada fica igual.
**Where**: `supabase/migrations/0031_fotos_do_modelo.sql`, `supabase/tests/0031_fotos_do_modelo.test.sql`, `supabase/tests/0016_matriz_rls.test.sql`
**Depends on**: None
**Reuses**: padrão da 0029
**Requirement**: VL-02, VL-03

**Done when**:

- [x] Cobre C20, C32 e C34 (db)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: db
**Gate**: Full
**Commit**: `feat(e09): fotos conferidas no banco [E9/T1]`

---

### T2: Salvar o modelo numa transação

**What**: Migration com `save_model`: só admin, cria oculto no fim da ordem ou atualiza a versão que a tela mostrava, com os apps marcados; tipos do banco gerados de novo.
**Where**: `supabase/migrations/0032_save_model.sql`, `supabase/tests/0032_save_model.test.sql`, `src/lib/supabase/types.ts`
**Depends on**: T1
**Reuses**: `is_admin()` (0007), padrão da 0030
**Requirement**: VL-02

**Done when**:

- [x] Cobre C9, C10, C16, C17, C18, C23 e C48 (db)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: db
**Gate**: Full
**Commit**: `feat(e09): salvar o modelo numa transação [E9/T2]`

---

### T3: Regras do modelo

**What**: Ler o formulário, limites, endereço a partir do nome (com "apps-e-acessorios" reservado) e os trechos com termo proibido.
**Where**: `src/lib/admin/vitrine/modelo.ts`, `src/lib/admin/vitrine/termos.ts`
**Depends on**: T2
**Reuses**: `findForbiddenTerms`
**Requirement**: VL-02

**Done when**:

- [x] Cobre C12, C13, C14 e C15 (unit)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e09): regras do modelo [E9/T3]`

---

### T4: Regras da foto

**What**: Conferir o tipo pelo conteúdo e os 4 MB, girar, reduzir para até 1600 px, converter para WebP sem metadados; validar a descrição. `sharp` entra no `package.json` na versão já instalada.
**Where**: `src/lib/admin/vitrine/foto.ts`, `src/lib/admin/vitrine/regras-da-foto.ts`, `package.json`, `pnpm-lock.yaml`
**Depends on**: T3
**Reuses**: `trechosProibidos`
**Requirement**: VL-03

**Done when**:

- [x] Cobre C26, C27, C28 e C35 (unit)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e09): regras da foto [E9/T4]`

---

### T5: Endereço das fotos do Storage no site

**What**: `enderecoDaFoto` no lugar das duas cópias de hoje; `next/image` aceita o Storage configurado; limite de envio de 4,4 MB.
**Where**: `src/lib/catalog/fotos.ts`, `src/lib/catalog/models.ts`, `src/lib/catalog/featured.ts`, `next.config.ts`
**Depends on**: T4
**Reuses**: `photoSrc`
**Requirement**: VL-03

**Done when**:

- [x] Cobre C25 (unit)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e09): endereço das fotos do Storage no site [E9/T5]`

---

### T6: Regras dos leads

**What**: Origem (campanha ou página), rótulos de status, começo da semana em Campo Grande e a máscara com os 4 últimos dígitos; `contato.ts` sobe para `src/lib/admin/`.
**Where**: `src/lib/admin/leads/lead.ts`, `src/lib/admin/contato.ts`
**Depends on**: T5
**Reuses**: `timezone.ts`, `conversa`
**Requirement**: VL-04

**Done when**:

- [x] Cobre C37, C38, C39 e C40 (unit)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e09): regras dos leads [E9/T6]`

---

### T7: Lista de modelos

**What**: `listarModelos` e a página com "+ Novo modelo", o cartão "Modelos na vitrine", o estado vazio e o aviso de banco fora; a recepção vê sem os botões. `Aviso`, `BotaoEnviar`, `estilos` e os utilitários do banco sobem de `agenda/` para uso comum.
**Where**: `src/lib/admin/vitrine/leitura.ts`, `src/lib/admin/banco.ts`, `src/app/admin/(painel)/vitrine/page.tsx`, `src/components/admin/vitrine/lista-modelos.tsx`
**Depends on**: T5
**Reuses**: `exigirEquipe`, `Button`
**Requirement**: VL-01

**Done when**:

- [x] Cobre C2, C3, C5, C6 e C45 (unit); desenha `.specs/features/e09-admin-vitrine-leads/captures/admin-vitrine-e-leads.png`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e09): lista de modelos [E9/T7]`

---

### T8: Formulário do modelo

**What**: As páginas de novo modelo e de edição, com os campos do spec, os erros junto do campo, o termo destacado e "Modelo não encontrado.".
**Where**: `src/app/admin/(painel)/vitrine/novo/page.tsx`, `src/app/admin/(painel)/vitrine/[id]/page.tsx`, `src/components/admin/vitrine/form-modelo.tsx`, `src/components/admin/vitrine/termo-destacado.tsx`
**Depends on**: T3, T7
**Reuses**: `TextField`, `CheckboxField`
**Requirement**: VL-02

**Done when**:

- [x] Cobre C4, C8, C12, C13, C15 e C50 (unit)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e09): formulário do modelo [E9/T8]`

---

### T9: Gravar o modelo

**What**: `salvarModelo` e a ação: chama `save_model`, trata nome repetido, versão antiga, envio repetido e banco fora, e mantém o que foi digitado.
**Where**: `src/lib/admin/vitrine/salvar-modelo.ts`, `src/lib/admin/vitrine/acoes.ts`
**Depends on**: T2, T8
**Reuses**: padrão de `salvarDisponibilidade`
**Requirement**: VL-02

**Done when**:

- [x] Cobre C9, C10, C14, C16, C17, C46 e C48 (unit)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e09): gravar o modelo [E9/T9]`

---

### T10: Mostrar e ocultar

**What**: "Mostrar no site" e "Ocultar do site", com as mensagens e a recusa sem foto.
**Where**: `src/lib/admin/vitrine/mostrar.ts`, `src/lib/admin/vitrine/acoes.ts`, `src/components/admin/vitrine/mostrar-no-site.tsx`
**Depends on**: T1, T9
**Reuses**: `Aviso`
**Requirement**: VL-02

**Done when**:

- [x] Cobre C19, C20 e C21 (unit)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e09): mostrar e ocultar [E9/T10]`

---

### T11: Enviar foto

**What**: "Enviar foto" com a descrição: confere, grava no Storage e depois no modelo; se a segunda parte falha, apaga o arquivo. O navegador confere o tamanho antes de enviar.
**Where**: `src/lib/admin/vitrine/fotos.ts`, `src/components/admin/vitrine/form-foto.tsx`, `src/lib/admin/vitrine/acoes.ts`
**Depends on**: T4, T10
**Reuses**: bucket `media` (0010)
**Requirement**: VL-03

**Done when**:

- [x] Cobre C25, C26, C27, C28, C29 e C34 (unit)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e09): enviar foto [E9/T11]`

---

### T12: Descrição e remoção de fotos

**What**: A lista de fotos com "Salvar descrição" e "Remover" com confirmação; a única foto de um modelo ativo não sai.
**Where**: `src/lib/admin/vitrine/fotos.ts`, `src/components/admin/vitrine/fotos-do-modelo.tsx`
**Depends on**: T11
**Reuses**: confirmação do E8
**Requirement**: VL-03

**Done when**:

- [x] Cobre C24, C27, C30, C31, C32 e C33 (unit)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e09): descrição e remoção de fotos [E9/T12]`

---

### T13: Lista de leads

**What**: `listarLeads` (50 por página), a contagem da semana e a página com o cartão "Leads de aparelho", o botão "WhatsApp", o estado vazio e o aviso de banco fora.
**Where**: `src/lib/admin/leads/leitura.ts`, `src/app/admin/(painel)/leads/page.tsx`, `src/components/admin/leads/lista-leads.tsx`
**Depends on**: T6, T7
**Reuses**: `listarAgendamentos` como padrão
**Requirement**: VL-04

**Done when**:

- [x] Cobre C36, C37, C38, C39, C40, C41, C42, C45 e C49 (unit); desenha `.specs/features/e09-admin-vitrine-leads/captures/admin-vitrine-e-leads.png`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e09): lista de leads [E9/T13]`

---

### T14: Vitrine no navegador

**What**: E2e do cadastro: lista, novo modelo, edição, termo destacado, mostrar e ocultar, com o efeito no site público, a recepção e a sessão expirada. Projeto próprio do Playwright, em série, depois dos outros.
**Where**: `e2e/admin-vitrine.spec.ts`, `e2e/vitrine-admin.ts`, `playwright.config.ts`
**Depends on**: T10
**Reuses**: `e2e/admin.ts`
**Requirement**: VL-01, VL-02

**Done when**:

- [x] Cobre C1 a C23 e C47 no que pede navegador (e2e)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `feat(e09): vitrine no navegador [E9/T14]`

---

### T15: Fotos no navegador

**What**: E2e das fotos: enviar, recusar, descrever, remover, a última foto e a foto na página pública.
**Where**: `e2e/admin-vitrine.spec.ts`
**Depends on**: T12, T14
**Reuses**: `e2e/vitrine-admin.ts`
**Requirement**: VL-03

**Done when**:

- [x] Cobre C24 a C34 no que pede navegador (e2e)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `feat(e09): fotos no navegador [E9/T15]`

---

### T16: Leads no navegador

**What**: E2e dos leads: um lead enviado pelo site aparece com a origem, o modelo e a hora; páginas, contagem e acesso.
**Where**: `e2e/admin-leads.spec.ts`
**Depends on**: T13
**Reuses**: `e2e/admin.ts`
**Requirement**: VL-04

**Done when**:

- [x] Cobre C36 a C44 no que pede navegador (e2e)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `feat(e09): leads no navegador [E9/T16]`

---

### T17: Telas, acessibilidade e sem JavaScript

**What**: As imagens das duas páginas em 1440 x 1000, 360 px sem rolagem lateral, axe, 18 px, 44 px e os fluxos sem JavaScript; correções que aparecerem.
**Where**: `e2e/admin-vitrine.spec.ts`, `e2e/admin-leads.spec.ts`
**Depends on**: T15, T16
**Reuses**: `e2e/medidas.ts`
**Requirement**: VL-01, VL-02, VL-03, VL-04

**Done when**:

- [x] Cobre C1, C7, C36, C44, C51 e C52 (e2e)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `feat(e09): telas, acessibilidade e sem JavaScript [E9/T17]`

---

## Checks

**C1** - `/admin/vitrine` tem o topo e o cartão "Modelos na vitrine" da captura (VL-01, AC 1)
Proof: run e2e | ✓ admin vitrine shows the card and the new model button
Proof: browser captures/admin-vitrine-e-leads.running.png

**C2** - Todos os modelos, ativos e ocultos, na ordem do catálogo, com foto, nome, rótulo, status, destaque e "Editar" (VL-01, AC 2)
Proof: run unit | ✓ ListaModelos shows every field of active and hidden models
Proof: run unit | ✓ listarModelos keeps hidden models in catalogue order
Proof: run e2e | ✓ admin vitrine lists the eight models of the catalogue

**C3** - Modelo sem foto mostra o quadro vazio com "Sem foto" (VL-01, AC 3)
Proof: run unit | ✓ ListaModelos names the empty frame of a model without photo

**C4** - "Editar" abre a página daquele modelo (VL-01, AC 4)
Proof: run unit | ✓ EditarModelo fills the form with the saved model
Proof: run e2e | ✓ admin vitrine editar opens the page of that model

**C5** - "Nenhum modelo cadastrado." (VL-01, AC 5)
Proof: run unit | ✓ ListaModelos shows the empty message

**C6** - A recepção vê a lista sem "+ Novo modelo" e sem "Editar" (VL-01, AC 6)
Proof: run unit | ✓ ListaModelos hides the buttons from the reception
Proof: run e2e | ✓ admin vitrine the reception sees the list without buttons

**C7** - Em 360 px, cada modelo com todos os dados e sem rolagem lateral (VL-01, AC 7)
Proof: run e2e | ✓ admin vitrine fits 360 px without side scroll

**C8** - O formulário tem os 14 campos do spec e nenhum de preço (VL-02, AC 1)
Proof: run unit | ✓ FormModelo has every field and none for price
Proof: run e2e | ✓ admin vitrine the new model form has every field

**C9** - Modelo novo nasce oculto, no fim da ordem, e abre a edição com "Modelo salvo. Agora envie as fotos." (VL-02, AC 2)
Proof: run db | ok save_model: cria oculto e no fim da ordem
Proof: run unit | ✓ salvarModelo sends a new model to its page
Proof: run e2e | ✓ admin vitrine a new model is saved hidden and opens its page

**C10** - A edição grava campos e apps juntos e mostra "Modelo salvo." (VL-02, AC 3)
Proof: run db | ok save_model: um app inválido deixa tudo como estava
Proof: run unit | ✓ salvarModelo saves an edit
Proof: run e2e | ✓ admin vitrine an edit saves fields and apps

**C11** - A edição de um modelo ativo aparece no site na próxima visita (VL-02, AC 4)
Proof: run e2e | ✓ admin vitrine an edit shows on the public pages

**C12** - Nome ou resumo vazio: "Preencha este campo." e o texto digitado fica (VL-02, AC 5)
Proof: run unit | ✓ validarModelo requires name and summary
Proof: run unit | ✓ FormModelo shows the required message and keeps the text

**C13** - Cada limite de tamanho é recusado junto do campo (VL-02, AC 6)
Proof: run unit | ✓ validarModelo refuses each field over its limit
Proof: run unit | ✓ FormModelo shows the limit next to the field

**C14** - "Já existe um modelo com este nome.", inclusive para "Apps e acessórios" (VL-02, AC 7)
Proof: run unit | ✓ validarModelo refuses the reserved address
Proof: run unit | ✓ salvarModelo shows the repeated name in the form
Proof: run e2e | ✓ admin vitrine a repeated name is refused

**C15** - "Teste grátis" em qualquer campo de texto não salva, e o termo aparece destacado (VL-02, AC 8)
Proof: run unit | ✓ validarModelo refuses a forbidden term in every text field
Proof: run unit | ✓ FormModelo highlights the forbidden term and keeps the text
Proof: run e2e | ✓ admin vitrine teste gratis is refused with the term highlighted
Proof: run e2e | ✓ admin vitrine a refused save takes the last success away

**C16** - Versão antiga não salva e mostra a frase do spec (VL-02, AC 9)
Proof: run db | ok save_model: recusa a versão antiga
Proof: run unit | ✓ salvarModelo refuses an old version
Proof: run e2e | ✓ admin vitrine an edit made in another window is refused

**C17** - A recepção não grava pelo painel nem direto no banco (VL-02, AC 10)
Proof: run db | ok save_model: a recepção não grava
Proof: run unit | ✓ salvarModeloAction refuses the reception
Proof: run unit | ✓ mostrarAction refuses the reception
Proof: run unit | ✓ ocultarAction refuses the reception
Proof: run unit | ✓ enviarFotoAction refuses the reception
Proof: run unit | ✓ salvarDescricaoAction refuses the reception
Proof: run unit | ✓ removerFotoAction refuses the reception
Proof: run e2e | ✓ admin vitrine the reception cannot open the form

**C18** - Criar e alterar ficam no `audit_log` com quem fez e a mudança (VL-02, AC 11)
Proof: run db | ok save_model: o registro guarda quem fez e a mudança
Proof: run db | ok save_model: os apps marcados ficam no registro

**C19** - "Mostrar no site" ativa o modelo com foto, avisa e o põe na vitrine (VL-02, AC 12)
Proof: run unit | ✓ mostrarModelo activates a model with a photo
Proof: run e2e | ✓ admin vitrine show puts the model on the public page

**C20** - Modelo sem foto continua oculto, com a frase do spec (VL-02, AC 13)
Proof: run db | ok fotos: modelo sem foto não ativa
Proof: run unit | ✓ mostrarModelo refuses a model without photo
Proof: run e2e | ✓ admin vitrine a model without photo stays hidden

**C21** - "Ocultar do site" avisa, tira da vitrine e da Home e o endereço responde 404 (VL-02, AC 14)
Proof: run unit | ✓ ocultarModelo hides the model
Proof: run e2e | ✓ admin vitrine hide removes the model and its page answers 404

**C22** - Ocultar e mostrar mantém o destaque, e o modelo volta à Home (VL-02, AC 15)
Proof: run e2e | ✓ admin vitrine a featured model returns to the home

**C23** - Mudar o nome mantém o endereço (VL-02, AC 16)
Proof: run db | ok save_model: a edição não muda endereço, ordem, destaque nem ativo
Proof: run e2e | ✓ admin vitrine a new name keeps the address

**C24** - A edição mostra as fotos em ordem com descrição, "Salvar descrição", "Remover" e "Enviar foto" (VL-03, AC 1)
Proof: run unit | ✓ FotosDoModelo lists the photos in order with their controls
Proof: run e2e | ✓ admin fotos the page lists the photos of the model

**C25** - Foto válida entra no fim, mostra "Foto enviada." e aparece na página pública (VL-03, AC 2)
Proof: run unit | ✓ enderecoDaFoto resolves storage public and full addresses
Proof: run unit | ✓ enviarFoto saves the photo at the end
Proof: run e2e | ✓ admin fotos a sent photo shows on the public page

**C26** - Sem descrição, a foto não é gravada: "Descreva a foto para quem não pode ver." (VL-03, AC 3)
Proof: run unit | ✓ validarDescricao refuses an empty description
Proof: run unit | ✓ FormFoto shows the missing description
Proof: run e2e | ✓ admin fotos a photo without description is refused
Proof: run e2e | ✓ admin fotos a refused photo takes the last success away

**C27** - Descrição acima de 160 caracteres ou com termo proibido é recusada junto do campo (VL-03, AC 4)
Proof: run unit | ✓ validarDescricao refuses a long text and a forbidden term
Proof: run unit | ✓ FormFoto highlights the forbidden term
Proof: run unit | ✓ FotosDoModelo shows the refused description next to its photo

**C28** - Arquivo de outro tipo, mesmo com nome .jpg, ou acima de 4 MB é recusado com a frase do spec (VL-03, AC 5)
Proof: run unit | ✓ prepararFoto refuses other content under a jpg name
Proof: run unit | ✓ prepararFoto refuses more than 4 MB
Proof: run unit | ✓ FormFoto refuses a big file before sending
Proof: run e2e | ✓ admin fotos a text file and a big photo are refused

**C29** - Falha no envio não deixa foto quebrada (VL-03, AC 6)
Proof: run unit | ✓ enviarFoto saves nothing when the storage fails
Proof: run unit | ✓ enviarFoto deletes the file when the row fails
Proof: run unit | ✓ FormFoto shows the failed sending

**C30** - "Remover" pede a confirmação do spec (VL-03, AC 7)
Proof: run unit | ✓ FotosDoModelo asks before removing
Proof: run e2e | ✓ admin fotos removing asks first

**C31** - Confirmar tira a foto, apaga o arquivo do painel e mostra "Foto removida."; arquivo do site em `public/` não é apagado (VL-03, AC 8)
Proof: run unit | ✓ removerFoto deletes the row and then the sent file
Proof: run unit | ✓ removerFoto keeps the files of the site
Proof: run e2e | ✓ admin fotos a removed photo leaves the model and the storage

**C32** - A única foto de um modelo ativo não sai (VL-03, AC 9)
Proof: run db | ok fotos: a última foto de um modelo ativo não sai
Proof: run unit | ✓ removerFoto explains the only photo of an active model
Proof: run e2e | ✓ admin fotos the only photo of an active model stays

**C33** - "Descrição salva." (VL-03, AC 10)
Proof: run unit | ✓ salvarDescricao saves the description
Proof: run unit | ✓ salvarDescricao does not report a removed photo as saved
Proof: run e2e | ✓ admin fotos the description of a photo removed elsewhere is not saved
Proof: run e2e | ✓ admin fotos a new description is saved

**C34** - A nona foto é recusada: "Use até 8 fotos por modelo." (VL-03, AC 11)
Proof: run db | ok fotos: a nona foto é recusada
Proof: run unit | ✓ enviarFoto refuses the ninth photo

**C35** - O arquivo publicado é WebP sem local nem câmera (VL-03, AC 12)
Proof: run unit | ✓ prepararFoto drops location and camera

**C36** - `/admin/leads` tem o cartão da captura, do lead mais novo ao mais antigo (VL-04, AC 1)
Proof: run unit | ✓ listarLeads orders from the newest
Proof: run e2e | ✓ admin leads lists from the newest to the oldest
Proof: browser captures/admin-leads.running.png

**C37** - Cada lead mostra nome, WhatsApp mascarado, modelo, origem, data e hora em Campo Grande e status (VL-04, AC 2)
Proof: run unit | ✓ mascararComFinal shows the area code the first and the last four digits
Proof: run unit | ✓ origemDoLead prefers the campaign and names each page
Proof: run unit | ✓ ListaLeads shows every field and the five statuses
Proof: run e2e | ✓ admin leads a lead sent from the site shows source model and time

**C38** - Lead sem modelo mostra "Sem modelo" (VL-04, AC 3)
Proof: run unit | ✓ ListaLeads shows sem modelo

**C39** - "<n> novos esta semana", desde segunda-feira 00:00 em Campo Grande; um só, "1 novo esta semana" (VL-04, AC 4)
Proof: run unit | ✓ inicioDaSemana starts on monday in campo grande
Proof: run unit | ✓ ListaLeads writes one and many of the week
Proof: run e2e | ✓ admin leads counts the leads of the week

**C40** - "WhatsApp" abre `https://wa.me/55<número>` em outra aba (VL-04, AC 5)
Proof: run unit | ✓ ListaLeads opens the conversation in another tab
Proof: run e2e | ✓ admin leads whatsapp opens the conversation

**C41** - 51 leads: 50 na primeira página e 1 na segunda (VL-04, AC 6)
Proof: run unit | ✓ ListaLeads shows anteriores and proximos only when there is a page
Proof: run e2e | ✓ admin leads 51 leads take two pages

**C42** - "Nenhum lead por enquanto." (VL-04, AC 7)
Proof: run unit | ✓ ListaLeads shows the empty message

**C43** - Quem não é da equipe não recebe lead, nem pela página nem pelo banco (VL-04, AC 8)
Proof: run db | ok leads: anon e conta sem perfil não leem nada
Proof: run e2e | ✓ admin leads without an account goes to the login

**C44** - Em 360 px, cada lead com todos os dados e sem rolagem lateral (VL-04, AC 9)
Proof: run e2e | ✓ admin leads fits 360 px without side scroll

**C45** - Banco fora ao abrir: "Não foi possível carregar. Tente de novo." (Edge Cases)
Proof: run unit | ✓ Vitrine shows the notice when the database is out
Proof: run unit | ✓ Leads shows the notice when the database is out

**C46** - Banco fora ao salvar: nada muda, o texto fica e a frase do spec aparece (Edge Cases)
Proof: run unit | ✓ salvarModelo keeps the text when the database is out
Proof: run unit | ✓ FormModelo shows the save failure and keeps the text

**C47** - Sessão expirada com o formulário aberto leva ao login com `?voltar=` e não grava (Edge Cases)
Proof: run e2e | ✓ admin vitrine an expired session goes to the login and saves nothing

**C48** - O mesmo modelo novo enviado duas vezes grava um só (Edge Cases)
Proof: run db | ok save_model: o mesmo envio duas vezes cria um modelo
Proof: run unit | ✓ salvarModelo saves once when sent twice

**C49** - Página além da última mostra a última, mesmo com o total num múltiplo de 50 (Edge Cases)
Proof: run unit | ✓ listarLeads opens the last page there is
Proof: run unit | ✓ listarLeads opens the last page when the total is exactly 50

**C50** - Modelo que não existe: "Modelo não encontrado." e "Voltar para a vitrine" (Edge Cases)
Proof: run unit | ✓ EditarModelo shows not found and the way back
Proof: run e2e | ✓ admin vitrine a missing model shows not found

**C51** - Listas, formulário, mostrar, ocultar e fotos funcionam sem JavaScript (Edge Cases)
Proof: run e2e | ✓ admin vitrine the whole registration works without javascript
Proof: run e2e | ✓ admin fotos a big photo without javascript comes back with the reason
Proof: run e2e | ✓ admin fotos a refused photo takes the last success away without javascript
Proof: run unit | ✓ adminProxy sends a photo over the server limit back to the model with the reason
Proof: run e2e | ✓ admin leads the list works without javascript

**C52** - WCAG 2.1 AA em todas as páginas do E9, texto de 18 px e alvos de 44 px (Edge Cases)
Proof: run e2e | ✓ admin vitrine every page has no axe violations 44 px targets and 18 px text
Proof: run e2e | ✓ admin leads has no axe violations 44 px targets and 18 px text

---

## Handoff

**Settled mid-build:** 2026-12-22 - no T14: a resposta de uma Server Action refaz a página (o cookie da sessão é renovado) e o formulário do modelo, remontado pela versão do banco, perdia a mensagem "mudou" e o texto digitado; a versão passa a viver no estado do formulário, que só remonta com um `vez` novo na URL. No T17: o título da página usa a Cormorant e o botão tem a altura da captura. Limites conhecidos: sem JavaScript, um arquivo acima de 4,4 MB volta à edição com a frase da recusa, mas em produção a Vercel recusa acima de 4,5 MB antes do nosso código, com a página de erro dela; "Mostrar no site" e "Ocultar do site" reabrem a página e perdem o que foi digitado e não salvo no formulário
**Dispatched:** 2026-12-22 - Verifier (validate.md) sobre e852346: returned (FAIL, 5 achados); 2026-12-22 - sub-agente das telas (verify-screens.md, captures/admin-vitrine-e-leads.png) sobre e852346: returned (4 linhas differs); 2026-12-22 - sub-agente das telas, rodada 2, sobre 033e66a: returned (matches)
**Walked:** 2026-12-22 - no navegador (build de produção, porta 3100, 1440 x 1000), com uma conta de equipe: em /admin/vitrine, os 8 modelos do seed com rótulo, "Ativo" e os 3 "Destaque"; "+ Novo modelo" recusou "Teste grátis" com o termo destacado, salvou o resumo corrigido e abriu a edição; "Mostrar no site" sem foto foi recusado; a foto sem descrição foi recusada e, com descrição, entrou; o modelo apareceu no site (200), a única foto não saiu, e "Ocultar do site" deu 404; um lead enviado em /aparelhos-auditivos/beltone-serene?utm_source=instagram apareceu em /admin/leads com "Instagram", "Beltone Serene" e a hora de Campo Grande. Os estados da captura: entrar em /admin/login com uma conta de `criarConta()` (e2e/admin.ts, senha em `SENHA_DE_TESTE`; apagar depois com `apagarContas`); a tabela de modelos em /admin/vitrine, só com o seed; a de leads em /admin/leads, com três leads gravados em `leads` como no teste "lists from the newest to the oldest" de e2e/admin-leads.spec.ts (Novo, Em contato e Avaliação agendada). Nada fora do spec
