# E8 Admin: agenda (mínimo da Etapa 1) Design

**Spec**: `.specs/features/e08-admin-agenda/spec.md`
**Status**: Approved (com as tarefas, 2026-12-22)

---

## Architecture Overview

As três páginas leem e gravam com a sessão da pessoa (`createClient`, RLS), nunca com o service role: o banco sabe quem mudou o quê e recusa o que a pessoa não pode fazer. O estado da tela fica na URL (período, status, página, agendamento aberto, aviso), então tudo funciona sem JavaScript, e recarregar não repete uma gravação. Cada gravação que dá certo termina em redirecionamento.

```mermaid
graph TD
    AG["/admin/agenda?periodo&status&pagina&ag"] --> LE[leitura.ts: lista, agendamento, regras]
    LE -->|sessão + RLS| DB[(appointments, patients, types)]
    AG --> PS[Painel Atendimento selecionado]
    PS --> AS[mudarStatusAction]
    AS --> G[exigirEquipe]
    G --> RS[status.ts: mudança válida?]
    RS --> UP["update ... where id e status = o que a tela mostrava"]
    UP --> TR[trigger: transição válida, audit_log]
    UP -->|cancelado| EM[notifyCancelledByClinic]
    DI["/admin/agenda/disponibilidade"] --> SD[salvarDisponibilidadeAction] --> RPC[save_availability numa transação]
    BL["/admin/agenda/bloqueios"] --> SB[salvarBloqueioAction / apagarBloqueioAction] --> BK[(blocks)]
    RPC --> SITE[motor de horários do E5]
    BK --> SITE
    UP --> SITE
```

O site não precisa de invalidação: `/api/horarios` e o fluxo de `/agendar` leem as regras, os bloqueios e os agendamentos a cada consulta (E5).

---

## Code Reuse Analysis

### Existing Components to Leverage

| Component | Location | How to Use |
| --- | --- | --- |
| `exigirEquipe` | `src/lib/admin/equipe.ts` | Primeira linha de cada página e de cada ação |
| `createClient` (servidor) | `src/lib/supabase/server.ts` | Leituras e gravações com a sessão (RLS) |
| `localDate`, `addDays`, `localToUtc`, `formatTime`, `formatLongDateTime` | `src/lib/booking/timezone.ts` | Períodos, bloqueios e textos em Campo Grande |
| `computeFreeTimes` | `src/lib/booking/slots.ts` | Não muda; prova que o site segue as regras salvas |
| `cancelamentoEmail`, `createMailer`, `logEmail` | `src/lib/email/` | E-mail ao paciente e registro da falha |
| `deliver` | `src/lib/notifications/notify.ts` | Envio de um só e-mail, no arquivo em que já vive |
| `MenuAdmin` | `src/components/admin/menu-admin.tsx` | Ganha a área do cartão "Disponibilidade" |
| `Button`, `TextField`, `SelectField` | `src/components/ui/` | Formulários; `TextField` passa a aceitar `date`, `time` e `number` |
| `criarConta`, `entrar` | `e2e/admin.ts` | Conta de equipe nos e2e |
| `mailpit` | `e2e/mailpit.ts` | Ler o e-mail de cancelamento |

### Integration Points

| System | Integration Method |
| --- | --- |
| Motor de horários (E5) | Lê `availability_rules`, `settings`, `blocks` e `appointments`; nenhum código dele muda |
| E-mails (E6) | `notifyCancelledByClinic`: só o e-mail ao paciente (AD-045, 4), sem o aviso à clínica |
| Link do paciente (E5) | Um agendamento cancelado já faz os dois links responderem "Este link não vale mais" |

---

## Components

### `status`

- **Purpose**: A tabela de mudanças válidas, os rótulos e a regra "só depois do início".
- **Location**: `src/lib/admin/agenda/status.ts`
- **Interfaces**: `mudancasValidas(status, inicio, agora)` → lista de status; `podeMudar(de, para, inicio, agora)` → boolean; `ROTULO_STATUS`

### `periodo`

- **Purpose**: Ler os filtros da URL e transformar o período em intervalo UTC.
- **Location**: `src/lib/admin/agenda/periodo.ts`
- **Interfaces**: `lerFiltros(params)` → `{ periodo, status, pagina }` (valor desconhecido vira o padrão); `intervalo(periodo, agora)` → `{ de, ate, ordem }`

### `contato`

- **Purpose**: Máscara do WhatsApp e endereço da conversa. O banco guarda 10 ou 11 dígitos sem o 55.
- **Location**: `src/lib/admin/agenda/contato.ts`
- **Interfaces**: `mascarar("67991272015")` → `"(67) 9 ····-····"`; `conversa("67991272015")` → `"https://wa.me/5567991272015"`

### `disponibilidade`

- **Purpose**: Ler e validar o formulário, resumir as regras para o cartão e achar os agendamentos fora das faixas.
- **Location**: `src/lib/admin/agenda/disponibilidade.ts`
- **Interfaces**: `lerDisponibilidade(formData)`, `validar(valores)` → `{ ok, dados } | { ok: false, erros }`, `resumo(regras, settings)` → linhas do cartão, `foraDasFaixas(agendamentos, regras)`
- **Regra**: um agendamento está dentro quando o intervalo inteiro cabe numa faixa do dia dele; faixas que se encostam contam como uma só.

### `bloqueios`

- **Purpose**: Ler e validar o formulário de bloqueio e montar o período em UTC.
- **Location**: `src/lib/admin/agenda/bloqueios.ts`
- **Interfaces**: `lerBloqueio(formData)`, `validarBloqueio(valores, agora)`, `descreverPeriodo(inicio, fim)`

### `leitura`

- **Purpose**: Todas as consultas do E8, com a sessão da pessoa e limite de 3 s.
- **Location**: `src/lib/admin/agenda/leitura.ts`
- **Interfaces**: `listarAgendamentos(filtros, agora)` → `{ linhas, total }`, `lerAgendamento(id)`, `lerRegras()`, `listarBloqueios(agora)`, `agendamentosNoPeriodo(de, ate)`, `futurosForaDoHorario(agora)`

### Ações

- **Location**: `src/lib/admin/agenda/acoes.ts` (`"use server"`), com a lógica testável em `mudar-status.ts`, `disponibilidade.ts` e `bloqueios.ts`
- **Interfaces**: `mudarStatusAction`, `salvarDisponibilidadeAction`, `salvarBloqueioAction`, `apagarBloqueioAction`

### Telas

- **Location**: `src/app/admin/(painel)/agenda/page.tsx`, `agenda/disponibilidade/page.tsx`, `agenda/bloqueios/page.tsx`; componentes em `src/components/admin/agenda/`
- **Componentes**: `Filtros`, `ListaAgendamentos`, `AtendimentoSelecionado`, `CartaoDisponibilidade`, `FormDisponibilidade`, `FormBloqueio`, `ListaBloqueios`

---

## Data Models

Duas migrations. A 0028 é do PR da reserva concorrente (E5b), então as do E8 começam em 0029.

**`0029_status_agendamento.sql`**

- Trigger `before update of status on appointments`: recusa (`check_violation`) toda mudança fora da tabela do spec e "realizado" ou "faltou" antes de `starts_at`. Vale para todo papel, menos `service_role` (o site) e `postgres` (migrations e limpeza).
- `write_audit_log`: numa mudança de status de `appointments`, o registro ganha `"status": {"before": ..., "after": ...}` ao lado de `"columns"`. Nenhum outro valor de `patients`, `appointments` ou `leads` entra (Q35, AD-031 continua valendo para dado pessoal).

**`0030_save_availability.sql`**

- `save_availability(p_rules jsonb, p_min_notice integer, p_deadline integer, p_step integer)`, `security invoker`: exige `is_admin()`, trava a linha de `settings`, apaga as regras, grava as novas e atualiza `settings`, tudo numa transação. Executável só por `authenticated`.

---

## Error Handling Strategy

| Error Scenario | Handling | User Impact |
| --- | --- | --- |
| O status mudou em outra janela | O `update` com `where status = <o da tela>` não acha linha; a ação relê | "Este agendamento mudou enquanto você olhava. Confira o status atual." |
| E-mail recusado, fora do ar ou paciente sem e-mail | Cancelamento fica; `logEmail` registra a falha | "Atendimento cancelado. Não conseguimos mandar o e-mail ao paciente agora." |
| Banco fora ao salvar | Nada gravado; o formulário volta com o que foi digitado | "Não foi possível salvar. Tente de novo." |
| Banco fora ao abrir a lista | A página abre sem dados | "Não foi possível carregar a agenda. Tente de novo." |
| Banco fora ao ler o cartão do menu | O cartão mostra só o título e "Editar regras" | O resto do painel segue |
| Bloqueio enviado duas vezes | O formulário leva o `id` do bloqueio; o segundo envio não insere | Um bloqueio só |
| Agendamento que não existe | A lista abre com o aviso | "Agendamento não encontrado." |

---

## Tech Decisions

| Decision | Choice | Rationale |
| --- | --- | --- |
| Quem grava | Sessão da pessoa com RLS | `audit_log` recebe quem mudou (`auth.uid()`) e o banco recusa o que o papel não permite |
| Estado da tela | URL e redirecionamento depois de gravar | Funciona sem JavaScript e recarregar não repete a gravação |
| Corrida entre janelas | Comparar o status da tela no próprio `update` | Uma instrução só, sem trava nem função nova |
| Fora do horário | Calculado na leitura, no servidor | A mesma regra serve ao aviso e ao link "Ver na lista" (`?fora=1`), que mostra só esses agendamentos |
| "Passados" | Antes de hoje 00:00 em Campo Grande | Nenhum agendamento aparece em "Hoje" e em "Passados" ao mesmo tempo |
| Lista sem período escolhido | Primeira opção do filtro, "A partir de hoje" | O AC 1 pede a lista de hoje em diante, e a pessoa precisa poder voltar a ela |
| Cartão no menu | O layout lê as regras e entrega o cartão pronto ao `MenuAdmin`, que o mostra em `/admin/agenda` e nas páginas abaixo dela | O menu é componente de navegador; a consulta fica no servidor |
| Texto do painel e do cartão | 18 px, como no menu (AD-044) | A captura desenha uns 13 a 15 px, abaixo do mínimo do projeto |
| E2e que mudam regras e bloqueios | Projeto próprio do Playwright, depois dos outros e em série | As regras são uma linha só, lida por todos os testes de agendamento |
