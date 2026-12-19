# E8 Admin: agenda (mínimo) Design

**Spec**: `.specs/features/e08-admin-agenda/spec.md`
**Status**: Approved (com as tarefas, 2026-12-19)

---

## Architecture Overview

As três páginas são Server Components que leem pelo cliente do Supabase da sessão (RLS da equipe, AD-016). Tudo que muda dados é uma Server Action guardada por `exigirEquipe()` (E7) e funciona sem JavaScript: os filtros, a página da lista, o atendimento escolhido e as confirmações vivem na URL (`?periodo=&status=&pagina=&id=&confirmar=`). As regras que o usuário vê (período, filtro, paginação, mudanças válidas, validação das faixas e dos bloqueios, contagem de agendamentos fora do horário) são funções puras em `src/lib/admin/agenda/`, testadas com relógio fixo em America/Campo_Grande; o banco repete o que é regra de integridade (mudança de status, faixas sem sobreposição, gravação numa só operação).

```mermaid
graph TD
    P1[/admin/agenda?periodo&status&pagina&id] --> Q[periodo.ts: intervalo e ordem] --> L[consulta appointments + patients + types + models, 50 por página]
    P1 --> PA[PainelAtendimento: mudancasValidas, WhatsApp mascarado]
    PA -->|Salvar status| A1[alterarStatus] --> R1[rpc change_appointment_status]
    R1 --> T1[trigger: só mudanças válidas fora do service role]
    R1 --> AU[audit_log com status antes e depois]
    A1 -->|cancelado| N[notifyCancelledByClinic: só o e-mail ao paciente + logEmail]
    P2[/admin/agenda/disponibilidade] --> A2[salvarDisponibilidade: valida faixas] --> R2[rpc save_availability: troca regras e settings numa transação]
    A2 --> F[foraDoHorario: agendamentos futuros fora das faixas]
    P3[/admin/agenda/bloqueios] --> A3[salvarBloqueio / apagarBloqueio] --> B[blocks, id do formulário contra envio duplo]
    R1 & R2 & B --> S[site: getFreeTimes lê regras, settings, bloqueios e agendamentos a cada consulta]
```

---

## Code Reuse Analysis

### Existing Components to Leverage

| Component | Location | How to Use |
| --- | --- | --- |
| `exigirEquipe` | `src/lib/admin/equipe.ts` | Guarda das páginas e de cada Server Action |
| `createClient` (servidor) | `src/lib/supabase/server.ts` | Leituras e escritas com a sessão (RLS) |
| `localToUtc`, `localDate`, `localWeekday`, `addDays`, `formatTime` | `src/lib/booking/timezone.ts` | Dia de hoje em Campo Grande, bloqueio de dia inteiro, faixas |
| `getFreeTimes` / `serviceAgendaReader` | `src/lib/booking/free-times.ts`, `repository.ts` | Já lê regras, settings e bloqueios a cada consulta: nada muda no site (AL-03 AC 6, AL-04 AC 4) |
| `cancelamentoEmail`, `deliver`, `logEmail` | `src/lib/email/paciente.tsx`, `src/lib/notifications/notify.ts`, `src/lib/email/log.ts` | E-mail de cancelamento do E6 e o registro da falha |
| `MenuAdmin` | `src/components/admin/menu-admin.tsx` | Ganha o cartão "Disponibilidade" nas páginas da Agenda |
| `Button`, `TextField`, `Eyebrow` | `src/components/ui/` | Formulários das três páginas |
| `criarConta`, `entrar` dos e2e | `e2e/admin.ts` | Sessão de admin nos e2e |
| `bookWithLinks`, Mailpit | `e2e/db.ts`, `e2e/mailpit.ts` | Agendamentos de teste e leitura do e-mail de cancelamento |

### Integration Points

| System | Integration Method |
| --- | --- |
| Banco | Migration `0028_admin_status.sql` (trigger de mudanças válidas, RPC `change_appointment_status`, status antes e depois no `audit_log`, links do paciente vencidos ao cancelar) e `0029_admin_disponibilidade.sql` (RPC `save_availability`) |
| Site público | Nenhuma mudança: o `/agendar` já recalcula os horários a cada consulta |
| E-mail | `notifyCancelledByClinic` em `src/lib/notifications/notify.ts`, só ao paciente (a clínica foi quem cancelou) |

---

## Components

### Regras puras da Agenda

- **Purpose**: O que a lista mostra e o que o painel oferece.
- **Location**: `src/lib/admin/agenda/periodo.ts`, `src/lib/admin/agenda/status.ts`, `src/lib/admin/agenda/whatsapp.ts`
- **Interfaces**:
  - `lerFiltros(params): { periodo, status, pagina, id }` - valores desconhecidos caem no padrão
  - `intervaloDoPeriodo(periodo, agora): { desde?: Date; ate?: Date; ordem: "asc" | "desc" }` - "futuros" (padrão, de hoje 00:00 em diante), "hoje", "7", "30", "passados" (antes de hoje 00:00, do mais recente)
  - `mudancasValidas(status, inicio, agora): Status[]` - AL-02 AC 1 e 2
  - `mascararWhatsapp(numero): string` → `"(67) 9 ····-····"`; `linkWhatsapp(numero)` → `https://wa.me/55<DDD><número>`

### Ações da Agenda

- **Purpose**: Mudar o status, salvar a disponibilidade, salvar e apagar bloqueios, com as mensagens do spec.
- **Location**: `src/lib/admin/agenda/alterar-status.ts`, `disponibilidade.ts`, `bloqueios.ts` (lógica com dependências injetadas, como `bookAppointment`); `src/lib/admin/agenda/acoes.ts` (`"use server"`, liga a lógica ao Supabase e ao e-mail)
- **Interfaces**:
  - `alterarStatus({ id, de, para, confirmado }, deps): EstadoStatus` - sem `confirmado`, "cancelado" volta pedindo confirmação
  - `salvarDisponibilidade(form, deps): EstadoDisponibilidade` - erros por faixa, por dia e por campo; sucesso com `foraDoHorario`
  - `foraDoHorario(agendamentos, faixas): number` - agendamentos futuros não cancelados que não cabem inteiros numa faixa do seu dia em Campo Grande
  - `salvarBloqueio(form, deps)`, `apagarBloqueio(id, deps)`
- **Reuses**: `exigirEquipe`, `deliver`/`logEmail`, `timezone.ts`

### Telas

- `src/app/admin/(painel)/agenda/page.tsx`: linha do topo (título "Agenda" e "Bloquear horário"), filtros (formulário GET), `ListaAgendamentos`, `PainelAtendimento`.
- `src/components/admin/agenda/lista-agendamentos.tsx`, `painel-atendimento.tsx`, `form-status.tsx`, `resumo-disponibilidade.tsx`, `form-disponibilidade.tsx`, `form-bloqueio.tsx`, `lista-bloqueios.tsx`.
- `src/app/admin/(painel)/agenda/disponibilidade/page.tsx` e `bloqueios/page.tsx`.
- Abaixo de 1024 px, com `id` na URL, a lista some e o painel ocupa o lugar, com o link "Voltar para a lista" (mesmos filtros, sem `id`).
- "Adicionar faixa" e "Remover" são botões de envio do próprio formulário (`name="acao"`), que a ação devolve com a faixa a mais ou a menos sem gravar: funcionam sem JavaScript.

---

## Data Models

Nada de tabela nova. Duas migrations:

**`0028_admin_status.sql`**

- `appointments_status_transition` (BEFORE UPDATE OF status): quando `current_user` é `authenticated` ou `anon`, recusa (`check_violation`) mudança fora de pendente → confirmado/cancelado; confirmado → realizado/faltou/cancelado; realizado ↔ faltou; e realizado/faltou com `starts_at > now()`. O service role e as funções do E5 seguem como estão.
- `change_appointment_status(p_id uuid, p_de appointment_status, p_para appointment_status) returns jsonb`, `security invoker`, para `authenticated`: `update ... where id = p_id and status = p_de`; devolve `{status: "ok"}`, `{status: "same"}` quando o gravado já é `p_para` (envio duplo), `{status: "changed", atual}` ou `{status: "not_found"}`. A RLS (equipe altera) e o trigger valem dentro dela.
- `expire_tokens_on_cancel` (AFTER UPDATE OF status, `security definer`): ao virar cancelado, marca `used_at` nos `booking_tokens` do agendamento (o mesmo que `cancel_appointment` faz pelo link).
- `write_audit_log`: em `appointments`, quando o status muda, o `diff` ganha `{"status": {"before", "after"}}` além dos nomes das colunas (status não é dado pessoal; LGPD, Q35).

**`0029_admin_disponibilidade.sql`**

- `save_availability(p_faixas jsonb, p_antecedencia int, p_reagendar int, p_intervalo int) returns void`, `security invoker`, só admin (RLS de `availability_rules` e `settings`): valida 0 a 168, intervalo em {15, 20, 30, 45, 60}, fim depois do início e faixas do mesmo dia sem sobreposição (`raise` com `check_violation`); apaga as regras, insere as do formulário (`valid_from` e `valid_to` nulos) e atualiza `settings`, numa transação.

Bloqueio: o formulário leva um `id` (uuid gerado na página); o insert com esse `id` repetido é tratado como já salvo (AL-04 e envio duplo).

---

## Error Handling Strategy

| Error Scenario | Handling | User Impact |
| --- | --- | --- |
| Banco fora ou erro inesperado | Nada é gravado; a ação devolve erro geral | "Não foi possível salvar. Tente de novo." |
| Status mudou em outra janela | RPC devolve `changed` com o atual | "Este agendamento mudou enquanto você olhava. Confira o status atual." |
| Envio duplo do mesmo status | RPC devolve `same`; sem novo e-mail | A mensagem de sucesso, uma gravação |
| E-mail de cancelamento falha ou paciente sem e-mail | Cancelamento fica; `logEmail` registra | "Atendimento cancelado. Não conseguimos mandar o e-mail ao paciente agora." |
| `id` inexistente na URL | Painel não abre | "Agendamento não encontrado." e a lista |
| Sessão vencida | `exigirEquipe` redireciona antes de gravar | Login com `?voltar=` |

---

## Risks & Concerns

| Concern | Location (file:line) | Impact | Mitigation |
| --- | --- | --- | --- |
| Os e2e que mudam regras, settings e bloqueios alteram os horários que `horarios.spec.ts` e `agendar.spec.ts` conferem em paralelo | `playwright.config.ts:44` | Testes do E5 falhariam ao acaso | Os e2e de disponibilidade e bloqueios entram no projeto `settings`, que roda depois do `chromium`, e restauram as regras do seed ao terminar |
| `audit_log` de `appointments` guarda só nomes de colunas | `supabase/migrations/0015_audit_log.sql:27` | AL-02 AC 10 pede o status anterior e o novo | `write_audit_log` passa a incluir o status antes e depois em `appointments` (0028) |
| `notifyCancelled` também avisa a clínica | `src/lib/notifications/notify.ts:205` | A clínica receberia aviso do próprio cancelamento | Função nova só com o e-mail ao paciente, reaproveitando `deliver` |
| `patients.email` pode ser nulo | `supabase/migrations/0013_agenda_agendamentos.sql:14` | Sem destino para o e-mail | Conta como falha de envio (AL-02 AC 8) |

---

## Tech Decisions (only non-obvious ones)

| Decision | Choice | Rationale |
| --- | --- | --- |
| Estado da tela | Na URL (`periodo`, `status`, `pagina`, `id`, `confirmar`) | Funciona sem JavaScript e com o botão voltar |
| Mudança de status | RPC com o status esperado (`p_de`) | Pega a mudança feita em outra janela e o envio duplo numa só consulta |
| Validação de status no banco | Trigger por `current_user` | Recusa chamada direta de qualquer sessão (AL-02 AC 9) sem tocar nas funções do E5, que rodam como service role |
| Salvar disponibilidade | Uma RPC | "Numa só operação" (AL-03 AC 5): regras e settings mudam juntos ou nada muda |
| Período padrão | "De hoje em diante" (sem fim) | AL-01 AC 1; os quatro filtros do AC 3 ficam como opções |
| Botão "Salvar status" ao lado de "Alterar status" | Formulário com botão de envio | Sem JavaScript não há como enviar a escolha do select; a captura não o desenha |
