# E8 Admin: agenda (mínimo) Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier, the screens sub-agent, the gate).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Spec**: `.specs/features/e08-admin-agenda/spec.md`
**Design**: `.specs/features/e08-admin-agenda/design.md`
**Status**: Approved
**Approved**: 2026-12-19 - user: "Aprovar e seguir (Recomendado)" e "3 sub-agentes (Recomendado)" (respostas a "Aprova o design e as tarefas com essas duas diferenças?" e "Prefere 3 sub-agentes ou executar aqui?")
**Build**: `pnpm build; pnpm typecheck; pnpm lint`
**Run unit**: `pnpm exec vitest run src/lib/admin/agenda src/components/admin src/lib/notifications --reporter=verbose`
**Run db**: `pnpm db:test`
**Run e2e**: `pnpm exec playwright test e2e/admin-agenda.spec.ts e2e/admin-agenda-regras.spec.ts e2e/admin-agenda-bloqueios.spec.ts --reporter=list`

Nada de deploy nem banco remoto. Migrations só no Supabase local. Os e-mails vão para o Mailpit local.

---

## Test Coverage Matrix

> Generated from project guidelines and spec - confirm before Execute. Guidelines found: `CLAUDE.md`, `tasks.md` do E5 e do E7, lições L-012, L-013, L-017, L-018.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Migrations (trigger, RPCs, auditoria) | pgTAP | Cada mudança válida e inválida, envio duplo, outra janela, transação inteira ou nada, papel de quem chama | `supabase/tests/*.sql` | `pnpm db:test` |
| Regras puras (período, status, WhatsApp, faixas, bloqueios) | unit (relógio fixo, fuso de Campo Grande) | 1:1 com os ACs; linhas que devem ficar de fora (L-013) | `src/lib/admin/agenda/*.test.ts` | `pnpm test` |
| Ações (lógica com dependências injetadas) | unit (Supabase e e-mail simulados) | Mensagens do spec, falha do banco, falha do e-mail | `src/lib/admin/agenda/*.test.ts`, `src/lib/notifications/*.test.ts` | `pnpm test` |
| Componentes | unit (Testing Library) | Textos, opções, erros mostrados no formulário renderizado (L-018) | `src/components/admin/**/*.test.tsx` | `pnpm test` |
| Páginas reais com banco, Mailpit e `/agendar` | e2e com axe | Cada história na página real (L-012), sem JavaScript, larguras | `e2e/admin-agenda*.spec.ts` | `pnpm test:e2e` |

## Gate Check Commands

| Gate Level | When to Use | Command |
| --- | --- | --- |
| Quick | Tarefas só com testes unitários | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test` |
| Full | Tarefa com banco ou e2e | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e` |

---

## Execution Plan

### Phase 1: Banco

```
T1 → T2
```

### Phase 2: Regras e ações

```
T3 → T4
T1 → T5
T4 → T5
T2 → T6
T3 → T7
```

### Phase 3: Lista e status

```
T6 → T8
T3 → T9
T4 → T10
T5 → T10
T8 → T11
T9 → T11
T10 → T11
```

### Phase 4: Disponibilidade

```
T6 → T12
T11 → T12
T12 → T13
```

### Phase 5: Bloqueios

```
T7 → T14
T11 → T14
T14 → T15
```

### Phase 6: Acabamento

```
T13 → T16
T15 → T16
```

---

## Task Breakdown

### T1: Mudanças de status no banco

**What**: Migration com o trigger de mudanças válidas (só para `authenticated` e `anon`), a RPC `change_appointment_status(p_id, p_de, p_para)` com `ok`, `same`, `changed` e `not_found`, o trigger que vence os links do paciente ao cancelar e o status antes e depois no `audit_log` de `appointments`.
**Where**: `supabase/migrations/0028_admin_status.sql` (teste em `supabase/tests/0028_admin_status.test.sql`)
**Depends on**: None
**Reuses**: `write_audit_log` (0015), `cancel_appointment` (0020)
**Requirement**: AL-02

**Done when**:

- [x] Cobre C17, C19, C20 e C48 (db); os testes de 0018 a 0020 seguem verdes
- [x] `pnpm db:types` atualiza `src/lib/supabase/types.ts`
- [x] Gate full passa

**Tests**: integration
**Gate**: full

---

### T2: Salvar disponibilidade numa transação

**What**: Migration com a RPC `save_availability(p_faixas, p_antecedencia, p_reagendar, p_intervalo)`, só admin, que valida e troca regras e settings juntos.
**Where**: `supabase/migrations/0029_admin_disponibilidade.sql` (teste em `supabase/tests/0029_admin_disponibilidade.test.sql`)
**Depends on**: T1
**Reuses**: RLS de `availability_rules` e `settings`
**Requirement**: AL-03

**Done when**:

- [x] Cobre C25 e C29 (db)
- [x] Gate full passa

**Tests**: integration
**Gate**: full

---

### T3: Período, filtros e páginas da lista

**What**: `lerFiltros`, `intervaloDoPeriodo` e `paginacao` (50 por página) em Campo Grande.
**Where**: `src/lib/admin/agenda/periodo.ts`
**Depends on**: None
**Reuses**: `localDate`, `localToUtc`, `addDays`
**Requirement**: AL-01

**Done when**:

- [x] Cobre C1, C3, C4 e C5 (unit), com relógio fixo perto da meia-noite de Campo Grande
- [x] Gate quick passa

**Tests**: unit
**Gate**: quick

---

### T4: Mudanças válidas e WhatsApp

**What**: `mudancasValidas`, rótulos dos status, `mascararWhatsapp` e `linkWhatsapp`.
**Where**: `src/lib/admin/agenda/status.ts`, `src/lib/admin/agenda/whatsapp.ts`
**Depends on**: T3
**Reuses**: `appointment_status` de `src/lib/supabase/types.ts`
**Requirement**: AL-01, AL-02

**Done when**:

- [x] Cobre C8, C9, C11 e C12 (unit)
- [x] Gate quick passa

**Tests**: unit
**Gate**: quick

---

### T5: Ação de mudar o status

**What**: `alterarStatus` com confirmação do cancelamento, `notifyCancelledByClinic` (só o e-mail ao paciente) e as mensagens do spec.
**Where**: `src/lib/admin/agenda/alterar-status.ts`, `src/lib/notifications/notify.ts`
**Depends on**: T1, T4
**Reuses**: `deliver`, `cancelamentoEmail`, `logEmail`
**Requirement**: AL-02

**Done when**:

- [x] Cobre C13, C15, C17, C18 e C45 (unit)
- [x] Gate quick passa

**Tests**: unit
**Gate**: quick

---

### T6: Ação de salvar a disponibilidade

**What**: `salvarDisponibilidade` (ler o formulário, "Adicionar faixa", "Remover", validar, chamar a RPC) e `foraDoHorario`.
**Where**: `src/lib/admin/agenda/disponibilidade.ts`
**Depends on**: T2
**Reuses**: `localDate`, `localWeekday`, `formatTime`
**Requirement**: AL-03

**Done when**:

- [x] Cobre C23, C24, C25, C27, C28, C29, C30, C31 e C45 (unit)
- [x] Gate quick passa

**Tests**: unit
**Gate**: quick

---

### T7: Ações de bloqueio

**What**: `salvarBloqueio` (dia inteiro, vários dias, horas; id do formulário contra envio duplo; agendamentos do período) e `apagarBloqueio`.
**Where**: `src/lib/admin/agenda/bloqueios.ts`
**Depends on**: T3
**Reuses**: `localToUtc`, `addDays`
**Requirement**: AL-04

**Done when**:

- [x] Cobre C34, C35, C37, C40, C41, C42, C43, C45, C47 e C48 (unit)
- [x] Gate quick passa

**Tests**: unit
**Gate**: quick

---

### T8: Cartão "Disponibilidade" no menu

**What**: `ResumoDisponibilidade` (dias e faixas, intervalo de almoço, antecedência, prazo, "Editar regras") e o cartão no `MenuAdmin` só nas páginas da Agenda, lido no layout do painel.
**Where**: `src/components/admin/agenda/resumo-disponibilidade.tsx` (e a prop nova em `src/components/admin/menu-admin.tsx`, lida em `src/app/admin/(painel)/layout.tsx`)
**Depends on**: T6
**Reuses**: `MenuAdmin`, `Eyebrow`
**Requirement**: AL-03

**Done when**:

- [x] Cobre C21 (unit); os testes do `MenuAdmin` seguem verdes
- [x] Gate quick passa

**Tests**: unit
**Gate**: quick

---

### T9: Lista de agendamentos

**What**: `ListaAgendamentos` com as linhas, a lista vazia e "Anteriores" e "Próximos".
**Where**: `src/components/admin/agenda/lista-agendamentos.tsx`
**Depends on**: T3
**Reuses**: `formatTime`, `formatDayChip`
**Requirement**: AL-01

**Done when**:

- [x] Cobre C2, C5 e C6 (unit)
- [x] Gate quick passa

**Tests**: unit
**Gate**: quick

---

### T10: Painel "Atendimento selecionado"

**What**: `PainelAtendimento` e `FormStatus` (select só com as mudanças válidas, "Salvar status", confirmação do cancelamento, botão WhatsApp).
**Where**: `src/components/admin/agenda/painel-atendimento.tsx` (e `form-status.tsx` ao lado)
**Depends on**: T4, T5
**Reuses**: `Button`, `mascararWhatsapp`, `linkWhatsapp`
**Requirement**: AL-01, AL-02

**Done when**:

- [x] Cobre C7, C11, C14 e C49 (unit)
- [x] Gate quick passa

**Tests**: unit
**Gate**: quick

---

### T11: Página `/admin/agenda`

**What**: As Server Actions da Agenda (`acoes.ts`) e a página com a linha do topo, os filtros, a lista e o painel, mais o e2e da lista e do status.
**Where**: `src/app/admin/(painel)/agenda/page.tsx` (com `src/lib/admin/agenda/acoes.ts` e `e2e/admin-agenda.spec.ts`)
**Depends on**: T8, T9, T10
**Reuses**: `exigirEquipe`, `createClient`, `bookWithLinks`, Mailpit
**Requirement**: AL-01, AL-02

**Done when**:

- [x] Cobre as provas e2e de C1 a C17, C46, C49 e C50 (agenda)
- [x] Gate full passa

**Tests**: e2e
**Gate**: full

---

### T12: Página de disponibilidade

**What**: `FormDisponibilidade` (segunda a domingo, faixas, três campos, erros junto do que errou, aviso dos agendamentos fora) e a página `/admin/agenda/disponibilidade`.
**Where**: `src/components/admin/agenda/form-disponibilidade.tsx` (e `src/app/admin/(painel)/agenda/disponibilidade/page.tsx`)
**Depends on**: T6, T11
**Reuses**: `TextField`, `Button`
**Requirement**: AL-03

**Done when**:

- [x] Cobre C22, C28 e C31 (unit)
- [x] Gate quick passa

**Tests**: unit
**Gate**: quick

---

### T13: Disponibilidade no navegador

**What**: e2e da disponibilidade contra o `/agendar` real, no projeto `settings` do Playwright, restaurando as regras do seed ao fim.
**Where**: `e2e/admin-agenda-regras.spec.ts` (e o `testMatch` do projeto `settings` em `playwright.config.ts`)
**Depends on**: T12
**Reuses**: `e2e/admin.ts`, `e2e/db.ts`
**Requirement**: AL-03

**Done when**:

- [x] Cobre as provas e2e de C21 a C32 e C50 (regras)
- [x] Gate full passa

**Tests**: e2e
**Gate**: full

---

### T14: Página de bloqueios

**What**: `FormBloqueio`, `ListaBloqueios` (com a confirmação de apagar) e a página `/admin/agenda/bloqueios`.
**Where**: `src/components/admin/agenda/form-bloqueio.tsx` (com `lista-bloqueios.tsx` e `src/app/admin/(painel)/agenda/bloqueios/page.tsx`)
**Depends on**: T7, T11
**Reuses**: `TextField`, `Button`
**Requirement**: AL-04

**Done when**:

- [x] Cobre C38, C39 e C43 (unit)
- [x] Gate quick passa

**Tests**: unit
**Gate**: quick

---

### T15: Bloqueios no navegador

**What**: e2e dos bloqueios contra o `/agendar` real, no projeto `settings`.
**Where**: `e2e/admin-agenda-bloqueios.spec.ts`
**Depends on**: T14
**Reuses**: `e2e/admin.ts`, `e2e/db.ts`
**Requirement**: AL-04

**Done when**:

- [x] Cobre as provas e2e de C33 a C44 e C50 (bloqueios)
- [x] Gate full passa

**Tests**: e2e
**Gate**: full

---

### T16: Acessibilidade, larguras e foto da captura

**What**: e2e de axe, alvos de 44 px, texto de 18 px e larguras de 360 a 1440 px nas três páginas, e a foto `captures/admin-agenda.running.png` em 1440x1000.
**Where**: `e2e/admin-agenda.spec.ts` (testes novos)
**Depends on**: T13, T15
**Reuses**: `@axe-core/playwright` como no E7
**Requirement**: AL-01

**Done when**:

- [x] Cobre C10 e C51; a foto `.specs/features/e08-admin-agenda/captures/admin-agenda.running.png` existe
- [x] Gate full passa

**Tests**: e2e
**Gate**: full

---

## Checks

**C1** - `/admin/agenda` lista de hoje (00:00 em Campo Grande) em diante, em ordem de início, com o topo, o painel e o cartão da captura (AL-01, AC 1)
Proof: run unit | ✓ intervaloDoPeriodo starts the default period at midnight in Campo Grande
Proof: run e2e | ✓ admin agenda lists from today in start order and leaves yesterday out
Proof: browser captures/admin-agenda.running.png

**C2** - Cada linha mostra dia e hora em Campo Grande, nome, tipo, modalidade, status, modelo e origem quando houver (AL-01, AC 2)
Proof: run unit | ✓ ListaAgendamentos shows day time name type modality status model and source
Proof: run e2e | ✓ admin agenda each row shows the appointment details

**C3** - "Hoje", "Próximos 7 dias", "Próximos 30 dias" e "Passados" listam só o período, os passados do mais recente (AL-01, AC 3)
Proof: run unit | ✓ intervaloDoPeriodo gives today 7 days 30 days and past ranges
Proof: run unit | ✓ intervaloDoPeriodo orders past from the most recent
Proof: run e2e | ✓ admin agenda each period lists only its appointments

**C4** - O filtro de status deixa só esse status no período (AL-01, AC 4)
Proof: run unit | ✓ lerFiltros ignores an unknown period status or page
Proof: run e2e | ✓ admin agenda the status filter keeps only that status in the period

**C5** - Mais de 50 agendamentos: 50 por página com "Anteriores" e "Próximos" (AL-01, AC 5)
Proof: run unit | ✓ paginacao shows 50 per page with anteriores and proximos
Proof: run unit | ✓ ListaAgendamentos links anteriores and proximos with the same filters
Proof: run e2e | ✓ admin agenda pages of 50 with anteriores and proximos

**C6** - Período sem agendamentos mostra "Nenhum agendamento neste período." (AL-01, AC 6)
Proof: run unit | ✓ ListaAgendamentos with no rows says nenhum agendamento neste periodo
Proof: run e2e | ✓ admin agenda an empty period shows the empty message

**C7** - Escolher uma linha abre "Atendimento selecionado" com nome, tipo e modalidade, "Quando", WhatsApp mascarado, "Status", "Alterar status", o botão "WhatsApp" e a frase da captura (AL-01, AC 7)
Proof: run unit | ✓ PainelAtendimento shows name type modality quando whatsapp status and the note
Proof: run e2e | ✓ admin agenda choosing a row opens the selected appointment

**C8** - O botão "WhatsApp" abre `https://wa.me/<número>` em outra aba (AL-01, AC 8)
Proof: run unit | ✓ linkWhatsapp builds the wa.me link with the full number
Proof: run e2e | ✓ admin agenda the whatsapp button opens wa.me in a new tab

**C9** - A página mostra o WhatsApp só mascarado, com o DDD e o primeiro dígito (AL-01, AC 9)
Proof: run unit | ✓ mascararWhatsapp shows only the area code and the first digit
Proof: run e2e | ✓ admin agenda the page never shows the full whatsapp

**C10** - Abaixo de 1024 px o painel abre no lugar da lista, com "Voltar para a lista", sem rolagem lateral a partir de 360 px (AL-01, AC 10)
Proof: run e2e | ✓ admin agenda below 1024 px the panel replaces the list with voltar para a lista
Proof: run e2e | ✓ admin agenda has no horizontal scroll from 360 to 1440 px

**C11** - "Alterar status" oferece só as mudanças válidas a partir do status atual (AL-02, AC 1)
Proof: run unit | ✓ mudancasValidas follows the allowed changes for each status
Proof: run unit | ✓ FormStatus offers only the valid changes
Proof: run e2e | ✓ admin agenda alterar status offers only the valid changes

**C12** - Antes do início, "Realizado" e "Faltou" ficam fora (AL-02, AC 2)
Proof: run unit | ✓ mudancasValidas leaves realizado and faltou out before the start

**C13** - Salvar uma mudança que não é cancelar grava, mostra "Status atualizado." e o novo status no painel e na lista (AL-02, AC 3)
Proof: run unit | ✓ alterarStatus saves a valid change and says status atualizado
Proof: run e2e | ✓ admin agenda confirming a pending appointment updates the panel and the list

**C14** - "Cancelado" pede confirmação com nome, dia e hora e os botões "Cancelar atendimento" e "Voltar" (AL-02, AC 4)
Proof: run unit | ✓ FormStatus asks to confirm the cancellation with the name day and time
Proof: run e2e | ✓ admin agenda cancelling asks for confirmation

**C15** - Confirmar grava "cancelado", manda o e-mail de cancelamento do E6 e mostra "Atendimento cancelado. Avisamos o paciente por e-mail." (AL-02, AC 5)
Proof: run unit | ✓ alterarStatus cancels and sends the patient the cancellation email
Proof: run e2e | ✓ admin agenda cancelling sends the patient the cancellation email

**C16** - O horário cancelado volta ao site (AL-02, AC 6)
Proof: run e2e | ✓ admin agenda a cancelled time comes back on the site

**C17** - Mudança inválida a partir do gravado não grava e mostra a frase com o status gravado (AL-02, AC 7)
Proof: run db | ok change_appointment_status reports a status changed elsewhere
Proof: run unit | ✓ alterarStatus shows the recorded status when it changed elsewhere
Proof: run e2e | ✓ admin agenda a change made in another window is refused

**C18** - E-mail que não sai mantém o cancelamento, registra a falha e mostra a frase do AC 8 (AL-02, AC 8)
Proof: run unit | ✓ alterarStatus keeps the cancellation and logs a failed email
Proof: run unit | ✓ alterarStatus counts a patient without email as a failed email

**C19** - O banco recusa mudança fora da lista para quem não é o service role (AL-02, AC 9)
Proof: run db | ok an authenticated update from cancelado is refused
Proof: run db | ok an authenticated realizado before the start is refused
Proof: run db | ok the service role is not limited by the transition rule

**C20** - Toda mudança registra no `audit_log` quem mudou, o status anterior e o novo (AL-02, AC 10)
Proof: run db | ok a status change logs the actor and the status before and after

**C21** - O cartão "Disponibilidade" do menu resume as regras gravadas e leva a "Editar regras" (AL-03, AC 1)
Proof: run unit | ✓ ResumoDisponibilidade summarizes days ranges lunch notice and deadline
Proof: run unit | ✓ MenuAdmin shows the disponibilidade card only on agenda pages
Proof: run e2e | ✓ admin agenda regras the menu card shows the saved rules and links to editar regras

**C22** - A página mostra segunda a domingo com as faixas e os três campos gravados (AL-03, AC 2)
Proof: run unit | ✓ FormDisponibilidade shows monday to sunday with the saved ranges and fields
Proof: run e2e | ✓ admin agenda regras the page shows the saved rules

**C23** - "Adicionar faixa" acrescenta uma faixa no dia (AL-03, AC 3)
Proof: run unit | ✓ salvarDisponibilidade adicionar adds a range to the day without saving
Proof: run e2e | ✓ admin agenda regras adicionar faixa and remover work without javascript

**C24** - "Remover" tira a faixa do formulário (AL-03, AC 4)
Proof: run unit | ✓ salvarDisponibilidade remover takes the range out without saving

**C25** - Salvar troca faixas e regras numa só operação e mostra "Disponibilidade salva." (AL-03, AC 5)
Proof: run db | ok save_availability replaces the rules and the settings
Proof: run db | ok save_availability changes nothing when a value is invalid
Proof: run unit | ✓ salvarDisponibilidade saves valid rules and says disponibilidade salva

**C26** - Depois de salvar, o site oferece só os horários das novas faixas, antecedência e intervalo (AL-03, AC 6)
Proof: run e2e | ✓ admin agenda regras the site offers only the new times

**C27** - Agendamentos futuros fora das novas faixas ficam e a tela diz quantos, com "Ver na lista" (AL-03, AC 7)
Proof: run unit | ✓ foraDoHorario counts future appointments outside the new ranges
Proof: run unit | ✓ foraDoHorario leaves out cancelled and past appointments
Proof: run e2e | ✓ admin agenda regras says how many future appointments are outside and keeps them

**C28** - Faixa com fim antes ou igual ao início não salva e mostra "O fim precisa ser depois do início." junto da faixa (AL-03, AC 8)
Proof: run unit | ✓ salvarDisponibilidade refuses a range that does not end after it starts
Proof: run unit | ✓ FormDisponibilidade shows each error next to its range day or field

**C29** - Faixas sobrepostas no mesmo dia não salvam e mostram "As faixas de <dia> se sobrepõem." (AL-03, AC 9)
Proof: run unit | ✓ salvarDisponibilidade refuses overlapping ranges on the same day
Proof: run db | ok save_availability refuses overlapping ranges

**C30** - Antecedência ou prazo fora de 0 a 168 não salva e mostra "Use um número de 0 a 168." (AL-03, AC 10)
Proof: run unit | ✓ salvarDisponibilidade refuses notice and deadline outside 0 to 168

**C31** - "Intervalo entre horários" só tem 15, 20, 30, 45 e 60 minutos (AL-03, AC 11)
Proof: run unit | ✓ FormDisponibilidade offers only 15 20 30 45 and 60 minutes
Proof: run unit | ✓ salvarDisponibilidade refuses another interval

**C32** - Dia sem faixas fica fechado no site (AL-03, AC 12)
Proof: run e2e | ✓ admin agenda regras a day without ranges has no times on the site

**C33** - "Bloquear horário" abre `/admin/agenda/bloqueios` com o formulário e a lista (AL-04, AC 1)
Proof: run e2e | ✓ admin agenda bloqueios bloquear horario opens the blocks page

**C34** - Dia inteiro grava de 00:00 da data inicial às 24:00 da final em Campo Grande e mostra "Bloqueio salvo." (AL-04, AC 2)
Proof: run unit | ✓ salvarBloqueio stores whole days from midnight to midnight in Campo Grande

**C35** - Bloqueio de horas grava o período em Campo Grande (AL-04, AC 3)
Proof: run unit | ✓ salvarBloqueio stores an hours block in Campo Grande

**C36** - O site deixa de oferecer os horários que tocam o bloqueio (AL-04, AC 4)
Proof: run e2e | ✓ admin agenda bloqueios a whole day block empties that day on the site
Proof: run e2e | ✓ admin agenda bloqueios an hours block removes the times it touches

**C37** - Bloqueio sobre agendamentos salva, mantém e lista dia, hora e nome de cada um (AL-04, AC 5)
Proof: run unit | ✓ salvarBloqueio saves and lists the appointments in the period
Proof: run e2e | ✓ admin agenda bloqueios a block over an appointment lists it and keeps it

**C38** - A lista mostra os bloqueios que não terminaram, em ordem de início, com período e motivo (AL-04, AC 6)
Proof: run unit | ✓ ListaBloqueios shows period and reason in start order
Proof: run e2e | ✓ admin agenda bloqueios lists only blocks that have not ended

**C39** - "Apagar" pede confirmação com o período e os botões "Apagar bloqueio" e "Voltar" (AL-04, AC 7)
Proof: run unit | ✓ ListaBloqueios asks before apagar with the period

**C40** - Confirmar apaga, mostra "Bloqueio apagado." e os horários voltam (AL-04, AC 8)
Proof: run unit | ✓ apagarBloqueio deletes and says bloqueio apagado
Proof: run e2e | ✓ admin agenda bloqueios apagar brings the times back

**C41** - Fim antes ou igual ao início não salva e mostra "O fim precisa ser depois do início." (AL-04, AC 9)
Proof: run unit | ✓ salvarBloqueio refuses an end that is not after the start

**C42** - Bloqueio que termina antes de agora não salva e mostra "O bloqueio precisa terminar no futuro." (AL-04, AC 10)
Proof: run unit | ✓ salvarBloqueio refuses a block that already ended

**C43** - Motivo com mais de 200 caracteres não salva e mostra "Use até 200 caracteres." (AL-04, AC 11)
Proof: run unit | ✓ salvarBloqueio refuses a reason over 200 characters
Proof: run unit | ✓ FormBloqueio shows each error next to its field

**C44** - O motivo aparece só no painel, nunca no site (AL-04, AC 12)
Proof: run e2e | ✓ admin agenda bloqueios the reason never reaches the public site

**C45** - Banco fora: nada muda e "Não foi possível salvar. Tente de novo." (edge case)
Proof: run unit | ✓ alterarStatus says nao foi possivel salvar when the database fails
Proof: run unit | ✓ salvarDisponibilidade says nao foi possivel salvar when the database fails
Proof: run unit | ✓ salvarBloqueio says nao foi possivel salvar when the database fails

**C46** - Sessão vencida não grava e leva ao login com `?voltar=` (edge case)
Proof: run e2e | ✓ admin agenda an expired session saves nothing and goes to the login

**C47** - Bloqueio que atravessa a meia-noite de Campo Grande bloqueia os dois dias (edge case)
Proof: run unit | ✓ salvarBloqueio a several days block covers every day in Campo Grande

**C48** - Envio duplo grava uma vez só o bloqueio e a mudança de status (edge case)
Proof: run db | ok change_appointment_status twice records one change
Proof: run unit | ✓ salvarBloqueio with the same form id saves once

**C49** - Agendamento que não existe mostra "Agendamento não encontrado." e a lista (edge case)
Proof: run unit | ✓ PainelAtendimento without an appointment says agendamento nao encontrado
Proof: run e2e | ✓ admin agenda an unknown id shows agendamento nao encontrado and the list

**C50** - Lista, filtros, status, disponibilidade e bloqueios funcionam sem JavaScript (edge case)
Proof: run e2e | ✓ admin agenda works without javascript
Proof: run e2e | ✓ admin agenda regras saves without javascript
Proof: run e2e | ✓ admin agenda bloqueios saves and deletes without javascript

**C52** - Com 1 agendamento, os avisos de disponibilidade e de bloqueio usam o singular (edge case, AD-047)
Proof: run unit | ✓ foraDoHorario message uses the singular for one appointment
Proof: run unit | ✓ salvarBloqueio message uses the singular for one appointment

**C51** - As três páginas cumprem WCAG 2.1 AA, texto de leitura de 18 px e alvos de 44 px (edge case)
Proof: run e2e | ✓ admin agenda the three pages have no axe violations
Proof: run e2e | ✓ admin agenda the three pages have 44 px targets and 18 px text

---

## Handoff

**Settled mid-build:** botão "Salvar status" ao lado do select e filtro padrão "De hoje em diante", aprovados com as tarefas (AD-046). Textos novos do lote 1 para a Luciana revisar: "Escolha 15, 20, 30, 45 ou 60 minutos." e "Informe uma data válida."; envio duplo de status mostra "Status atualizado." sem novo e-mail; `0014_audit_log.test.sql` passou a esperar o status antes e depois (AL-02 AC 10). Lote 2: o cartão "Disponibilidade" fica no menu do desktop e, abaixo de 1024 px, no topo de `/admin/agenda` (o menu do celular segue com os 3 links do E7); a confirmação do cancelamento é estado da ação; o proxy deixa passar POST de Server Action sem sessão e `exigirEquipe` manda ao login com `voltar`; textos novos para revisão: "Período", "Status", "Todos", "Filtrar", "Sem horários de atendimento.", "Fechado", "Salvar disponibilidade", "Início", "Fim", "<n> minutos", "Modelo:", "Origem:". Lote 3 (achado 6 do Verifier): "Bloqueios", "Novo bloqueio", "Próximos bloqueios", "Nenhum bloqueio marcado.", "Tipo de bloqueio", "Dia inteiro", "Algumas horas", "Data inicial", "Data final", "Data", "Motivo (opcional)", "Salvar bloqueio", "Apagar", o prefixo "Atenção:", "Intervalo <h> às <h>" e a forma dos períodos ("quinta-feira, 14 de janeiro (dia inteiro)", "... das 14:00 às 15:00"). Correções: "Informe o horário de início.", "Escolha o novo status.". 2026-12-20, usuário: "18 px e singular" (AD-047)
**Dispatched:** lote 1 (T1 a T7) em e02e4e7, returned (T1 12af6f8 a T7 bc5950b; db 162, unit 613); lote 2 (T8 a T13) em 694e7ec, returned (T8 3d14f8d a T13 98c5fb3; unit 633, e2e 286); lote 3 (T14 a T16) em 98c5fb3, returned (T14 c527515, T15 c7c6386, T16 4e28329; unit 638, e2e 299); Verifier e screens rodada 1 em 994d516, returned (verification.md 45f5159: FAIL, 7 achados; screens.md ea16907: 3 linhas differs); correções em 45f5159 (primeiro envio perdido no reinício do container, sem commits); reenviadas em 78d34f5 com o singular (AD-047), returned (c34b2c6 a 668c958; db 165, unit 645, e2e 302); check_proofs rodada 2 em 06cf6e7 (duas falhas fora do E8 em link e medicao, depois uma terceira tentativa verde: 101 pass, só C1 à espera das telas; provas e72a108); screens rodada 2 em 0e5e376, returned (45cf1e5: matches, as 3 linhas reabertas passaram a same); tabela de achados e C52 corrigidos em 2615a41; provas finais 102 de 102 em 75c002d (056afcf); `validate_verification.py` 0; lições L-054 a L-059 e L-012. Largura do painel (400 px) mantida pelo usuário em 2026-12-20 (AD-046)
**Walked:** 2026-12-19, build de 4e28329 em `pnpm start --port 3100`, Supabase local. Entrar em `/admin/login` com uma conta de admin criada pelo service role, como `criarConta` de `e2e/admin.ts` (a da visita foi apagada depois, porque `0006_papeis.test.sql` conta os perfis; quem tirar fotos apaga a sua ao fim). Dados: Maria Aparecida (terça seguinte, 10:00, confirmado), Pedro Lima (terça, 13:30, pendente, depois confirmado na visita), Helena Costa (quarta, 14:00, teleconsulta, cancelada na visita), Roberto Silva (3 dias atrás, confirmado). AL-01: `/admin/agenda` lista Maria, Pedro e Helena e não Roberto; `?periodo=passados` mostra Roberto; clicar em Maria abre o painel da captura (estado da captura: `/admin/agenda?id=<Maria>` em 1440x1000) com "(67) 9 ····-····" e sem o número completo. AL-02: Pedro pendente oferece só Confirmado e Cancelado; confirmar mostra "Status atualizado."; cancelar Helena pergunta "Cancelar o atendimento de Helena Costa em quarta-feira, 23 de dezembro às 14:00? O paciente recebe um e-mail avisando.", e confirmar mostra "Atendimento cancelado. Avisamos o paciente por e-mail." com o e-mail no Mailpit. AL-03: "Editar regras" abre `/admin/agenda/disponibilidade` de segunda a domingo; salvar mostra "Disponibilidade salva.". AL-04: "Bloquear horário" abre `/admin/agenda/bloqueios`; bloqueio de dia inteiro na quarta com o motivo "Congresso de audiologia" mostra "Bloqueio salvo." e entra em "Próximos bloqueios"; o motivo não aparece no `/agendar`. Achado fora do E8: logo depois do login, a página fica um instante com dois `<main id="conteudo">` (o do login e o do painel), até recarregar.

---

## Phase Execution Map

```
Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5 → Phase 6

Phase 1:  T1 → T2
Phase 2:  T3, T4, T5, T6, T7
Phase 3:  T8, T9, T10, T11
Phase 4:  T12 → T13
Phase 5:  T14 → T15
Phase 6:  T16
```

As dependências de cada tarefa estão no Execution Plan acima.

Lotes para sub-agentes (~7 tarefas, fases inteiras): Lote 1 = fases 1 e 2 (T1 a T7); Lote 2 = fases 3 e 4 (T8 a T13); Lote 3 = fases 5 e 6 (T14 a T16).
