# E8 Admin: agenda (mínimo da Etapa 1) Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier, the screens sub-agent, the gate).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Spec**: `.specs/features/e08-admin-agenda/spec.md`
**Design**: `.specs/features/e08-admin-agenda/design.md`
**Status**: Approved
**Approved**: 2026-12-22 - user: "Aprovar tarefas do E8" (resposta a "Você aprova o design e as 16 tarefas do E8, para eu executar aqui mesmo, uma por vez?")
**Build**: `pnpm build; pnpm typecheck; pnpm lint`
**Run unit**: `pnpm exec vitest run src/lib/admin src/components/admin src/lib/notifications src/components/ui --reporter=verbose`
**Run db**: `pnpm db:test`
**Run e2e**: `pnpm exec playwright test e2e/admin-agenda.spec.ts --project=chromium --reporter=list && pnpm exec playwright test e2e/admin-agenda-regras.spec.ts --project=agenda-regras --no-deps --reporter=list`

Nada de deploy nem banco remoto. Os e-mails vão para o Mailpit local. As migrations começam em 0029: a 0028 é do PR da reserva concorrente (E5b), que entra na `main` antes desta feature.

---

## Test Coverage Matrix

> Generated from project guidelines and spec - confirm before Execute. Guidelines found: `CLAUDE.md`, `tasks.md` do E5, do E6 e do E7.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Migrations (trigger de status, registro, `save_availability`) | pgTAP | Toda mudança válida e toda recusada, por papel; transação inteira ou nada | `supabase/tests/*.sql` | `pnpm db:test` |
| Regras puras (status, período, contato, disponibilidade, bloqueios) | unit (relógio fixo) | Todos os ramos, um teste por critério, casos de borda | `src/lib/admin/agenda/*.test.ts` | `pnpm test` |
| Ações do painel | unit (dependências simuladas) | Mensagens, recusas, e-mail, banco fora | `src/lib/admin/agenda/*.test.ts` | `pnpm test` |
| Componentes | unit (Testing Library) | O que a tela mostra, com os erros no formulário renderizado | `src/components/admin/agenda/*.test.tsx` | `pnpm test` |
| Fluxos reais com banco, site e Mailpit | e2e com axe | Cada história na página real, com e sem JavaScript | `e2e/admin-agenda*.spec.ts` | `pnpm test:e2e` |

## Gate Check Commands

| Gate Level | When to Use | Command |
| --- | --- | --- |
| Quick | Tarefas só com testes unitários | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test` |
| Full | Tarefa com banco ou e2e | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e` |

---

## Execution Plan

### Phase 1: Banco e regras

```
T1 → T2 → T3 → T4 → T5
```

### Phase 2: Lista e status

```
T3 → T6 → T7 → T8
T1 → T8
```

### Phase 3: Disponibilidade e bloqueios

```
T4 → T9 → T10
T2 → T10
T5 → T11 → T12
```

### Phase 4: Navegador

```
T8 → T13
T10 → T14
T12 → T15
T13 → T16
T14 → T16
T15 → T16
```

---

## Task Breakdown

### T1: Mudanças de status no banco e no registro

**What**: Migration com o trigger que recusa mudança de status fora da tabela do spec, e "realizado" ou "faltou" antes do início, para todo papel menos `service_role` e `postgres`; `write_audit_log` passa a guardar o status anterior e o novo de `appointments`, sem nenhum outro valor. A expectativa do teste 0014 para a mudança de status ganha esses dois valores, porque o AC 10 pede; as demais ficam iguais.
**Where**: `supabase/migrations/0029_status_agendamento.sql`, `supabase/tests/0029_status_agendamento.test.sql`, `supabase/tests/0014_audit_log.test.sql`
**Depends on**: None
**Reuses**: `write_audit_log` (0015)
**Requirement**: AL-02

**Done when**:

- [x] Cobre C19 e C20 (db)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: db
**Gate**: Full
**Commit**: `feat(e08): mudanças de status conferidas no banco [E8/T1]`

---

### T2: Gravar a disponibilidade numa transação

**What**: Migration com `save_availability(p_rules, p_min_notice, p_deadline, p_step)`: só admin, troca as faixas e as três regras de `settings` de uma vez, ou nada; tipos do banco gerados de novo.
**Where**: `supabase/migrations/0030_save_availability.sql`, `supabase/tests/0030_save_availability.test.sql`, `src/lib/supabase/types.ts`
**Depends on**: T1
**Reuses**: `is_admin()` (0007)
**Requirement**: AL-03

**Done when**:

- [x] Cobre C25 (db)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: db
**Gate**: Full
**Commit**: `feat(e08): disponibilidade gravada numa transação [E8/T2]`

---

### T3: Regras de status, período e contato

**What**: `mudancasValidas`, `podeMudar` e os rótulos; `lerFiltros` e `intervalo` em Campo Grande (padrão "A partir de hoje"); `mascarar` e `conversa` do WhatsApp.
**Where**: `src/lib/admin/agenda/status.ts`, `src/lib/admin/agenda/periodo.ts`, `src/lib/admin/agenda/contato.ts`
**Depends on**: T2
**Reuses**: `src/lib/booking/timezone.ts`
**Requirement**: AL-01, AL-02

**Done when**:

- [x] Cobre C3, C8, C9, C11 e C12 (unit)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e08): regras de status, período e contato [E8/T3]`

---

### T4: Regras da disponibilidade

**What**: Ler o formulário, acrescentar e tirar faixa, validar (fim depois do início, faixas sem sobreposição, 0 a 168, intervalo da lista), resumir as regras para o cartão e achar os agendamentos fora das faixas.
**Where**: `src/lib/admin/agenda/disponibilidade.ts`
**Depends on**: T3
**Reuses**: `src/lib/booking/timezone.ts`
**Requirement**: AL-03

**Done when**:

- [x] Cobre C21, C23, C24, C27, C28, C29, C30 e C31 (unit)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e08): regras da disponibilidade [E8/T4]`

---

### T5: Regras dos bloqueios

**What**: Ler o formulário, montar o período em UTC a partir de Campo Grande (dia inteiro, vários dias, horas de um dia), validar e descrever o período.
**Where**: `src/lib/admin/agenda/bloqueios.ts`
**Depends on**: T4
**Reuses**: `localToUtc`, `addDays`
**Requirement**: AL-04

**Done when**:

- [x] Cobre C34, C35, C41, C42, C43 e C47 (unit)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e08): regras dos bloqueios [E8/T5]`

---

### T6: Lista de agendamentos com filtros

**What**: `listarAgendamentos` com a sessão da pessoa (50 por página, ordem do período) e a página com a linha do topo (título "Agenda" e "Bloquear horário"), os filtros por endereço, a lista, "Anteriores" e "Próximos", o estado vazio e o aviso de banco fora.
**Where**: `src/lib/admin/agenda/leitura.ts`, `src/app/admin/(painel)/agenda/page.tsx`, `src/components/admin/agenda/filtros.tsx`, `src/components/admin/agenda/lista-agendamentos.tsx`
**Depends on**: T3
**Reuses**: `exigirEquipe`, `createClient`, `Button`
**Requirement**: AL-01

**Done when**:

- [x] Cobre C2, C4, C5, C6 e C33 (unit)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e08): lista de agendamentos com filtros [E8/T6]`

---

### T7: Painel "Atendimento selecionado"

**What**: O painel da captura para o agendamento de `?ag=`: nome, tipo e modalidade, "Quando", "WhatsApp" mascarado, "Status", "Alterar status", o botão "WhatsApp" em outra aba e a frase do pé; ao lado da lista em 1024 px ou mais, abaixo dela com "Voltar para a lista" em janelas menores; "Agendamento não encontrado." quando não existe.
**Where**: `src/components/admin/agenda/atendimento-selecionado.tsx`, `src/lib/admin/agenda/leitura.ts`, `src/app/admin/(painel)/agenda/page.tsx`
**Depends on**: T6
**Reuses**: tokens do E1
**Requirement**: AL-01

**Done when**:

- [x] Cobre C7 e C48 (unit); desenha `.specs/features/e08-admin-agenda/captures/admin-agenda.png`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e08): painel do atendimento selecionado [E8/T7]`

---

### T8: Mudar o status e avisar o cancelamento

**What**: `mudarStatus` com `update` condicionado ao status que a tela mostrava; confirmação antes de cancelar; `notifyCancelledByClinic`, que manda só o e-mail ao paciente e registra a falha; mensagens de sucesso, de mudança em outra janela e de banco fora.
**Where**: `src/lib/admin/agenda/mudar-status.ts`, `src/lib/admin/agenda/acoes.ts`, `src/lib/notifications/notify.ts`, `src/components/admin/agenda/atendimento-selecionado.tsx`
**Depends on**: T1, T7
**Reuses**: `cancelamentoEmail`, `deliver`, `logEmail`
**Requirement**: AL-02

**Done when**:

- [x] Cobre C13, C14, C15, C17, C18, C44, C45 e C46 (unit)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e08): mudar o status e avisar o cancelamento [E8/T8]`

---

### T9: Cartão "Disponibilidade" no menu

**What**: O cartão da captura no menu lateral e no menu do celular, em `/admin/agenda` e nas páginas abaixo dela, com o resumo das regras gravadas e "Editar regras"; sem faixas, diz que o site não oferece horários.
**Where**: `src/components/admin/agenda/cartao-disponibilidade.tsx`, `src/components/admin/menu-admin.tsx`, `src/app/admin/(painel)/layout.tsx`
**Depends on**: T4
**Reuses**: `resumo`, `MenuAdmin`
**Requirement**: AL-03

**Done when**:

- [x] Cobre C21 (unit); desenha `.specs/features/e08-admin-agenda/captures/admin-agenda.png`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e08): cartão da disponibilidade no menu [E8/T9]`

---

### T10: Página da disponibilidade

**What**: Formulário de segunda a domingo com "Adicionar faixa" e "Remover", antecedência, prazo e intervalo; erros junto do campo; ao salvar, "Disponibilidade salva." e o aviso dos agendamentos fora do novo horário, com "Ver na lista" (`?fora=1`).
**Where**: `src/app/admin/(painel)/agenda/disponibilidade/page.tsx`, `src/components/admin/agenda/form-disponibilidade.tsx`, `src/lib/admin/agenda/acoes.ts`, `src/components/ui/field.tsx`
**Depends on**: T2, T9
**Reuses**: `TextField`, `SelectField`, `save_availability`
**Requirement**: AL-03

**Done when**:

- [x] Cobre C22, C23, C24, C25, C27, C28, C29, C30, C31 e C44 (unit)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e08): página da disponibilidade [E8/T10]`

---

### T11: Página de bloqueios: criar e listar

**What**: Formulário de bloqueio (dia inteiro ou horas, datas, motivo) e lista dos que não terminaram; o formulário leva o `id` do bloqueio, então o segundo envio não grava outro; depois de salvar, a lista dos agendamentos que continuam marcados no período.
**Where**: `src/app/admin/(painel)/agenda/bloqueios/page.tsx`, `src/components/admin/agenda/form-bloqueio.tsx`, `src/components/admin/agenda/lista-bloqueios.tsx`, `src/lib/admin/agenda/acoes.ts`
**Depends on**: T5
**Reuses**: `TextField`, `Button`
**Requirement**: AL-04

**Done when**:

- [x] Cobre C33, C34, C35, C37, C38, C41, C42, C43, C44 e C46 (unit)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e08): criar e listar bloqueios [E8/T11]`

---

### T12: Apagar bloqueio

**What**: "Apagar" abre a confirmação com o período; "Apagar bloqueio" apaga e mostra "Bloqueio apagado."; "Voltar" não muda nada.
**Where**: `src/components/admin/agenda/lista-bloqueios.tsx`, `src/lib/admin/agenda/acoes.ts`
**Depends on**: T11
**Reuses**: `descreverPeriodo`
**Requirement**: AL-04

**Done when**:

- [x] Cobre C39 e C40 (unit)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e08): apagar bloqueio [E8/T12]`

---

### T13: Lista e status no navegador, com a foto

**What**: e2e com conta de equipe e agendamentos criados no teste: ordem, períodos, status, 51 linhas em duas páginas, painel, WhatsApp, cada mudança válida, cancelamento com o e-mail no Mailpit e o horário de volta no site, status mudado em outra janela, registro no `audit_log`; foto numa janela de 1440 × 1000 (o tamanho da captura).
**Where**: `e2e/admin-agenda.spec.ts`, `.specs/features/e08-admin-agenda/captures/admin-agenda.running.png`
**Depends on**: T8
**Reuses**: `e2e/admin.ts`, `e2e/db.ts`, `e2e/mailpit.ts`
**Requirement**: AL-01, AL-02

**Done when**:

- [x] Cobre C1 a C20 (e2e, os que têm prova no navegador)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `test(e08): lista e status no navegador [E8/T13]`

---

### T14: Disponibilidade no navegador

**What**: e2e em projeto próprio do Playwright, em série e depois dos outros, com as regras devolvidas no fim: mudar as faixas de terça e o intervalo e ver só os horários novos em `/agendar`; dia sem faixas fechado; faixa invertida sem mudança no banco; aviso dos agendamentos fora do horário e "Ver na lista".
**Where**: `e2e/admin-agenda-regras.spec.ts`, `playwright.config.ts`
**Depends on**: T10
**Reuses**: `e2e/admin.ts`, `e2e/db.ts`
**Requirement**: AL-03

**Done when**:

- [x] Cobre C21, C22, C25, C26, C27, C28 e C32 (e2e)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `test(e08): disponibilidade no navegador [E8/T14]`

---

### T15: Bloqueios no navegador

**What**: e2e no mesmo arquivo: dia inteiro sem horários em `/agendar`; horas bloqueadas com um agendamento dentro e o aviso; bloqueio que atravessa a meia-noite; motivo ausente do site; apagar e ver os horários de volta; envio repetido grava um só.
**Where**: `e2e/admin-agenda-regras.spec.ts`
**Depends on**: T12
**Reuses**: `e2e/admin.ts`, `e2e/db.ts`
**Requirement**: AL-04

**Done when**:

- [x] Cobre C33, C36, C37, C39, C40, C43, C46 e C47 (e2e)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `test(e08): bloqueios no navegador [E8/T15]`

---

### T16: Acessibilidade, celular e sem JavaScript

**What**: e2e das três páginas: axe sem violações, alvos de 44 px, texto de 18 px, sem rolagem lateral de 360 a 1440 px, painel abaixo da lista a 390 px, os cinco fluxos sem JavaScript, sessão vencida com formulário aberto.
**Where**: `e2e/admin-agenda.spec.ts`, `e2e/admin-agenda-regras.spec.ts`
**Depends on**: T13, T14, T15
**Reuses**: `e2e/pages.spec.ts` (axe e medidas)
**Requirement**: AL-01, AL-02, AL-03, AL-04

**Done when**:

- [x] Cobre C10, C45, C49 e C50 (e2e)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `test(e08): acessibilidade, celular e sem JavaScript [E8/T16]`

---

## Checks

**C1** - `/admin/agenda` lista de hoje 00:00 em diante, em ordem de início, com a linha do topo, o painel e o cartão da captura (AL-01, AC 1)
Proof: run e2e | ✓ admin agenda lists from today on in order of start
Proof: browser captures/admin-agenda.running.png

**C2** - Cada linha mostra dia e hora, nome, tipo, modalidade, status, modelo e origem quando houver (AL-01, AC 2)
Proof: run unit | ✓ ListaAgendamentos shows every field of a row and leaves out a missing model and source
Proof: run e2e | ✓ admin agenda a row shows the time in campo grande and every field

**C3** - "Hoje", "Próximos 7 dias", "Próximos 30 dias" e "Passados" listam só o seu período; os passados, do mais recente ao mais antigo (AL-01, AC 3)
Proof: run unit | ✓ intervalo gives each period in campo grande time and reverses the past
Proof: run e2e | ✓ admin agenda each period lists only its appointments

**C4** - O filtro de status vale dentro do período (AL-01, AC 4)
Proof: run unit | ✓ listarAgendamentos filters by status inside the period
Proof: run e2e | ✓ admin agenda the status filter keeps the period

**C5** - 51 agendamentos: 50 na primeira página e 1 na segunda, com "Anteriores" e "Próximos" (AL-01, AC 5)
Proof: run unit | ✓ ListaAgendamentos shows anteriores and proximos only when there is a page
Proof: run unit | ✓ listarAgendamentos opens the last page there is when the total drops to exactly 50
Proof: run unit | ✓ listarAgendamentos opens the last page of the ones outside the hours too
Proof: run e2e | ✓ admin agenda 51 appointments take two pages

**C6** - "Nenhum agendamento neste período." (AL-01, AC 6)
Proof: run unit | ✓ ListaAgendamentos shows the empty message
Proof: run e2e | ✓ admin agenda an empty period shows the empty message

**C7** - O painel mostra os campos, os botões e a frase do spec (AL-01, AC 7)
Proof: run unit | ✓ AtendimentoSelecionado shows the fields the actions and the closing sentence
Proof: run e2e | ✓ admin agenda choosing a row opens the panel

**C8** - "WhatsApp" abre `https://wa.me/55<número>` em outra aba (AL-01, AC 8)
Proof: run unit | ✓ conversa opens the full number with the country code
Proof: run e2e | ✓ admin agenda whatsapp opens the conversation in a new tab

**C9** - O WhatsApp aparece só mascarado: "(67) 9 ····-····" (AL-01, AC 9)
Proof: run unit | ✓ mascarar shows only the area code and the first digit
Proof: run e2e | ✓ admin agenda the visible text never has the full number

**C10** - Abaixo de 1024 px, o painel fica abaixo da lista com "Voltar para a lista", sem rolagem lateral de 360 px em diante (AL-01, AC 10)
Proof: run e2e | ✓ admin agenda below 1024 px the panel sits under the list without side scroll

**C11** - "Alterar status" oferece só as mudanças válidas de cada status (AL-02, AC 1)
Proof: run unit | ✓ mudancasValidas offers only the valid changes of each status
Proof: run e2e | ✓ admin agenda the panel offers only the valid changes

**C12** - Antes do início, "Realizado" e "Faltou" ficam fora (AL-02, AC 2)
Proof: run unit | ✓ mudancasValidas leaves realizado and faltou out before the start
Proof: run e2e | ✓ admin agenda a future appointment cannot be realizado or faltou

**C13** - Mudança válida grava, mostra "Status atualizado." e o novo status no painel e na lista (AL-02, AC 3)
Proof: run unit | ✓ mudarStatus saves a valid change and says status atualizado
Proof: run e2e | ✓ admin agenda a saved status shows in the panel and in the list

**C14** - "Cancelado" pede confirmação com o nome, o dia e a hora (AL-02, AC 4)
Proof: run unit | ✓ AtendimentoSelecionado asks before cancelling with name day and time
Proof: run e2e | ✓ admin agenda voltar keeps the appointment

**C15** - Cancelamento confirmado grava, manda o e-mail ao paciente, nenhum à clínica, e avisa (AL-02, AC 5)
Proof: run unit | ✓ mudarStatus cancels and emails only the patient
Proof: run e2e | ✓ admin agenda cancelling sends the patient one email and the clinic none

**C16** - O horário cancelado volta ao site (AL-02, AC 6)
Proof: run e2e | ✓ admin agenda a cancelled time is offered again on the site

**C17** - Status mudado em outra janela: nada gravado, a mensagem e o status gravado (AL-02, AC 7)
Proof: run unit | ✓ mudarStatus refuses when the saved status is no longer the one on the screen
Proof: run e2e | ✓ admin agenda a change made in another window is refused

**C18** - E-mail que não sai: cancelamento fica, falha registrada, mensagem própria, inclusive sem e-mail no cadastro (AL-02, AC 8)
Proof: run unit | ✓ mudarStatus keeps the cancellation and logs when the email fails
Proof: run unit | ✓ mudarStatus keeps the cancellation when the patient has no email
Proof: run unit | ✓ Agenda says that the cancellation email did not go out

**C19** - O banco recusa mudança fora da lista e antes da hora para `authenticated`, e deixa o service role (AL-02, AC 9)
Proof: run db | ok every status change outside the list is refused for the team
Proof: run db | ok realizado and faltou are refused before the start
Proof: run db | ok the service role is not held by the status rule

**C20** - O `audit_log` guarda quem mudou, o status anterior e o novo, e nenhum outro valor (AL-02, AC 10)
Proof: run db | ok a status change records who the old and the new status
Proof: run e2e | ✓ admin agenda the audit log has the person and both statuses

**C21** - O cartão "Disponibilidade" resume as regras gravadas e leva a "Editar regras" (AL-03, AC 1)
Proof: run unit | ✓ resumo groups equal days and shows the break the notice and the deadline
Proof: run unit | ✓ CartaoDisponibilidade shows the summary and editar regras
Proof: run unit | ✓ CartaoDisponibilidade leaves no old line behind when two groups of days become one
Proof: run e2e | ✓ admin regras the card in the menu shows the saved rules

**C22** - A página mostra de segunda a domingo e os três campos com os valores gravados (AL-03, AC 2)
Proof: run unit | ✓ FormDisponibilidade shows monday to sunday with the saved values
Proof: run e2e | ✓ admin regras the page opens with the saved rules

**C23** - "Adicionar faixa" acrescenta uma faixa no dia (AL-03, AC 3)
Proof: run unit | ✓ FormDisponibilidade adds a range to the chosen day

**C24** - "Remover" tira a faixa do formulário (AL-03, AC 4)
Proof: run unit | ✓ FormDisponibilidade removes only the chosen range

**C25** - Salvar troca faixas e regras de uma vez, ou nada, e mostra "Disponibilidade salva." (AL-03, AC 5)
Proof: run db | ok save_availability replaces rules and settings together
Proof: run db | ok save_availability changes nothing when one range is invalid
Proof: run db | ok save_availability is refused for the reception and the visitor
Proof: run e2e | ✓ admin regras saving shows disponibilidade salva

**C26** - O site oferece só os horários das novas faixas, com a nova antecedência e o novo intervalo (AL-03, AC 6)
Proof: run e2e | ✓ admin regras the site offers only the new times

**C27** - Agendamentos futuros fora do novo horário ficam, com a contagem e "Ver na lista" (AL-03, AC 7)
Proof: run unit | ✓ foraDasFaixas finds appointments not fully inside a range
Proof: run unit | ✓ avisoForaDoHorario says how many future appointments were left outside
Proof: run e2e | ✓ admin regras appointments outside the new hours stay and are listed

**C28** - Fim antes ou igual ao início: nada salvo, mensagem junto da faixa (AL-03, AC 8)
Proof: run unit | ✓ FormDisponibilidade shows the end before start error next to the range
Proof: run e2e | ✓ admin regras an inverted range changes nothing in the database

**C29** - Faixas que se sobrepõem: nada salvo, mensagem junto do dia; faixas que só se encostam valem (AL-03, AC 9)
Proof: run unit | ✓ FormDisponibilidade shows the overlap error next to the day
Proof: run unit | ✓ validar accepts ranges that only touch

**C30** - Antecedência e prazo só de 0 a 168, inteiros (AL-03, AC 10)
Proof: run unit | ✓ FormDisponibilidade refuses anything but whole numbers from 0 to 168

**C31** - Intervalo só de 15, 20, 30, 45 e 60 minutos, também no servidor (AL-03, AC 11)
Proof: run unit | ✓ FormDisponibilidade offers only the five steps
Proof: run unit | ✓ validar refuses a step outside the list

**C32** - Dia sem faixas fica fechado no site (AL-03, AC 12)
Proof: run e2e | ✓ admin regras a day without ranges has no times on the site

**C33** - "Bloquear horário" abre a página com o formulário e os bloqueios que não terminaram (AL-04, AC 1)
Proof: run unit | ✓ a agenda leva a bloquear horario
Proof: run e2e | ✓ admin regras bloquear horario opens the blocks page

**C34** - Dia inteiro grava de 00:00 da data inicial às 24:00 da final em Campo Grande (AL-04, AC 2)
Proof: run unit | ✓ validarBloqueio covers whole days in campo grande time
Proof: run unit | ✓ salvarBloqueio saves whole days and says bloqueio salvo

**C35** - Bloqueio de horas grava a data, o início e o fim em Campo Grande (AL-04, AC 3)
Proof: run unit | ✓ validarBloqueio covers some hours of one day in campo grande time

**C36** - Horários que tocam o bloqueio somem do site (AL-04, AC 4)
Proof: run e2e | ✓ admin regras a blocked day has no times on the site
Proof: run e2e | ✓ admin regras blocked hours take only the times that touch them

**C37** - Agendamentos no período ficam e são listados com dia, hora e nome (AL-04, AC 5)
Proof: run unit | ✓ ListaBloqueios lists the appointments that stay in the period
Proof: run e2e | ✓ admin regras a block over an appointment saves and lists it

**C38** - A lista mostra só os que não terminaram, em ordem de início, com período e motivo (AL-04, AC 6)
Proof: run unit | ✓ listarBloqueios leaves out the finished ones and orders by start

**C39** - "Apagar" pede confirmação com o período (AL-04, AC 7)
Proof: run unit | ✓ ListaBloqueios asks before deleting with the period
Proof: run e2e | ✓ admin regras voltar keeps the block

**C40** - "Apagar bloqueio" apaga, avisa e devolve os horários ao site (AL-04, AC 8)
Proof: run unit | ✓ apagarBloqueio deletes and says bloqueio apagado
Proof: run e2e | ✓ admin regras deleting a block brings the times back

**C41** - Fim antes ou igual ao início não salva (AL-04, AC 9)
Proof: run unit | ✓ FormBloqueio shows the end before start error

**C42** - Bloqueio que termina antes de agora não salva (AL-04, AC 10)
Proof: run unit | ✓ FormBloqueio refuses a block that already ended

**C43** - Motivo de 201 caracteres não salva, de 200 salva; o motivo não aparece no site (AL-04, AC 11 e 12)
Proof: run unit | ✓ FormBloqueio refuses 201 characters and accepts 200
Proof: run e2e | ✓ admin regras the reason never reaches the site

**C44** - Banco fora ao salvar: nada muda e "Não foi possível salvar. Tente de novo.", nas três gravações (Edge Cases)
Proof: run unit | ✓ mudarStatus with the database down says it could not save
Proof: run unit | ✓ Agenda says that the status was not saved even when the list did not load either
Proof: run unit | ✓ salvarDisponibilidade with the database down says it could not save
Proof: run unit | ✓ salvarBloqueio with the database down says it could not save

**C45** - Sessão vencida com formulário aberto não grava e leva ao login com `voltar` (Edge Cases)
Proof: run unit | ✓ acoes da agenda do nothing with an expired session
Proof: run e2e | ✓ admin agenda an expired session saves nothing and goes to the login

**C46** - Envio repetido grava um bloqueio só e uma mudança só (Edge Cases)
Proof: run unit | ✓ salvarBloqueio saves once when sent twice
Proof: run unit | ✓ mudarStatus saves once when sent twice
Proof: run e2e | ✓ admin regras sending the same block twice saves one

**C47** - Bloqueio que atravessa a meia-noite de Campo Grande tira horários dos dois dias (Edge Cases)
Proof: run unit | ✓ validarBloqueio keeps both days of a period over midnight
Proof: run e2e | ✓ admin regras a block over midnight takes times from both days

**C48** - Agendamento que não existe: "Agendamento não encontrado." e a lista (Edge Cases)
Proof: run unit | ✓ Agenda shows not found and the list for a missing appointment
Proof: run e2e | ✓ admin agenda a missing appointment shows not found and the list

**C49** - Lista, filtros, status, disponibilidade e bloqueios funcionam sem JavaScript (Edge Cases)
Proof: run e2e | ✓ admin agenda the list filters and status work without javascript
Proof: run e2e | ✓ admin regras the rules and the blocks work without javascript

**C50** - WCAG 2.1 AA nas três páginas, texto de 18 px e alvos de 44 px (Edge Cases)
Proof: run e2e | ✓ admin agenda has no axe violations 44 px targets and 18 px text
Proof: run e2e | ✓ admin regras both pages have no axe violations 44 px targets and 18 px text

---

## Handoff

**Settled mid-build:** 2026-12-22 - no T16: (a) com a sessão vencida, "Salvar status" não fazia nada com JavaScript, porque o navegador seguia o 303 do proxy por dentro da Server Action; o proxy do E7 passa a responder à ação com `x-action-redirect`, o cabeçalho do próprio Next; (b) os campos no fundo claro saíam com texto grafite sobre fundo quase preto, porque `--color-surface-sunken` só existia para o fundo escuro; ganhou o valor `off-white` em `[data-surface="light"]`; (c) os links "Voltar" ganharam 44 px de largura mínima.
**Dispatched:** 2026-12-22 - Verifier (validate.md) sobre f7bcfbf: returned (FAIL, 6 achados); 2026-12-22 - sub-agente das telas (verify-screens.md, captures/admin-agenda.png) sobre f7bcfbf: returned (1 linha differs: botão "Salvar status"); 2026-12-22 - sub-agente das telas, rodada 2, sobre a linha do botão (AD-047): returned (matches)
**Walked:** 2026-12-22 - no navegador (build de produção, porta 3100, 1440 x 1000), com uma conta de equipe: em /admin/agenda, a linha de um agendamento abriu o painel; "Confirmado" salvou com "Status atualizado."; "Cancelado" pediu a confirmação e "Cancelar atendimento" avisou o paciente; "Bloquear horário" abriu /admin/agenda/bloqueios, o bloqueio de dois dias foi salvo, listado e apagado com confirmação; "Editar regras" no cartão do menu abriu /admin/agenda/disponibilidade, que salvou. O estado da captura: um agendamento "confirmado" na lista "A partir de hoje", escolhido na linha. Nada fora do spec.
