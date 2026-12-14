# E5 Agendamento público Design

**Spec**: `.specs/features/e05-agendamento/spec.md` (aprovado em 2026-12-14)
**Status**: Approved (abordagem A, 2026-12-14)
**Decisões**: AD-004 (fuso), AD-005 (trava no banco), AD-008 e AD-029 (rate limit), AD-013 (tipos), AD-017 (`external_busy`), AD-024 (landing), AD-027 (honeypot), AD-031 (settings e seed), AD-033 (Q36 a Q40).
**Lições confirmadas**: L-012 (critério de página provado na página real), L-017 (foto na janela do tamanho da captura desde o round 1).

---

## Architecture Overview

### Abordagens

| | Onde roda o motor | Prós | Contras |
| --- | --- | --- | --- |
| **A (recomendada)** | Função pura em TypeScript (`src/lib/booking/slots.ts`); o servidor lê as tabelas com o service role e passa os dados a ela; o banco guarda a última palavra pela trava de exclusão e por funções de gravação | Os 9 critérios do motor viram testes unitários rápidos, com o fuso do processo trocado (o spec pede assim); um motor só para `/agendar`, landing e reagendamento | A regra "o horário está entre os livres" roda no servidor, não no banco; o banco só barra sobreposição, modalidade e prazo |
| B | Função SQL `free_slots(tipo, de, até)` chamada pelo servidor e pela função de gravação | Uma regra só, dentro do banco | Os critérios viram pgTAP, mais lentos de escrever e de rodar; fuso e grade em PL/pgSQL; o spec descreve o teste do motor como unitário |

Sigo a A. O que impede dano real (dois pacientes no mesmo horário, teleconsulta em tipo que não aceita, mudança dentro das 24 h) fica no banco nas duas.

```mermaid
sequenceDiagram
  participant N as Navegador (fluxo)
  participant P as /agendar (servidor)
  participant H as GET /api/horarios
  participant A as Server Action agendar
  participant DB as Postgres
  N->>P: GET /agendar?tipo=&modelo=
  P->>DB: tipos online (anon) e settings
  P-->>N: passo 1 com os tipos
  N->>H: ?tipo=<slug> ao chegar no passo 3
  H->>DB: regras, bloqueios, agendamentos, external_busy (service role)
  H-->>N: { days: [{ date, times[] }] } sem dado de ninguém
  N->>A: dados do passo 4, horário, tipo, modalidade, origem, UTM, honeypot
  A->>DB: hit_rate_limit, leitura da agenda (motor de novo), book_appointment
  DB-->>A: ok | taken
  A-->>N: confirmado | taken com horários novos | invalid | rate_limited | error
```

O link do e-mail (`/agendamento/<token>`) segue o mesmo caminho: a página confere a assinatura, lê o agendamento pelo hash e mostra o estado; as Server Actions de reagendar e cancelar chamam funções do banco que repetem as checagens sob trava.

---

## Code Reuse Analysis

| Existente | Local | Uso |
| --- | --- | --- |
| Rate limit e IP | `src/lib/security/rate-limit.ts` | `checkRateLimit("agendamento:<ip>", 1 h, 5)`, `clientIp` |
| Honeypot | `src/lib/security/honeypot.ts` | campo `website`, `isBot` |
| Validação do lead | `src/lib/leads/validate.ts` | nome (2 a 80), `whatsappDigits` e DDDs; o agendamento acrescenta e-mail |
| UTM e leitura de formulário | `src/lib/leads/form.ts` | `UTM_KEYS` |
| Padrão `createLead(input, deps)` | `src/lib/leads/create-lead.ts` | mesma ordem e dependências injetadas em `bookAppointment` |
| Versão do aceite | `src/content/privacidade.ts` | `PRIVACIDADE_ATUALIZADA_EM.iso` em `consent_version` |
| Cliente service role | `src/lib/supabase/service.ts` | leituras e RPCs do servidor |
| Settings públicos | `src/lib/settings.ts` | endereço, WhatsApp e telefone |
| Layout das landings | `src/app/(landing)/layout.tsx` | vira o componente `LandingShell`, usado também por `/agendar` e `/agendamento` |
| Campos | `src/components/ui/field.tsx` | `TextField`, `CheckboxField` |
| Botão, cartão, WhatsApp | `src/components/ui/button.tsx`, `card.tsx`, `src/components/site/whatsapp-link.tsx` | cartões e links do fluxo |
| Helper do e2e | `e2e/db.ts` | limpa `rate_limits`, cria e apaga agendamentos e tokens |

---

## Components

### Banco (só local)

| Migration | Conteúdo |
| --- | --- |
| `0018_agenda_publica.sql` | `settings.booking_horizon_days integer not null default 30 check (> 0)`; trigger `check_appointment_modality` (before insert or update of `type_id`, `modality`) que recusa modalidade que o tipo não aceita |
| `0019_book_appointment.sql` | `book_appointment(...) returns jsonb`: trava consultiva pelo WhatsApp, cria ou atualiza o paciente, confere tipo ativo e online, calcula `ends_at` com duração e folga, grava `confirmado` (Q36) e os 2 tokens com `expires_at = starts_at`; devolve `{"status":"ok"}` ou `{"status":"taken"}` ao pegar `exclusion_violation`. Execução só do `service_role` |
| `0020_link_agendamento.sql` | `reschedule_appointment(hash, novo_inicio, novo_hash_reagendar, novo_hash_cancelar)` e `cancel_appointment(hash)`: `select ... for update` do token; devolvem `ok`, `taken`, `invalid`, `expired` ou `deadline`, lendo `reschedule_deadline_hours` de `settings`; reagendar marca os 2 tokens antigos como usados e grava 2 novos. Execução só do `service_role` |

O seed troca os nomes e acrescenta as descrições de Q40. `pnpm db:types` regenera `src/lib/supabase/types.ts` depois de cada migration.

### Domínio (`src/lib/booking/`)

- **`timezone.ts`**: `CLINIC_TZ`; `localDate(instant)` ("2026-01-14"), `localWeekday(date)`, `localToUtc(date, "HH:MM")`, `addDays(date, n)`; formatação `formatTime`, `formatDayChip` ("TER" e "14"), `formatLongDateTime` ("terça-feira, 14 de janeiro, às 10:00"). Só `Intl` com `timeZone` explícito; nada usa o fuso do processo.
- **`slots.ts`**: `computeFreeTimes(input): FreeDay[]`, pura. Entrada: `now`, `settings` (passo, antecedência, horizonte), `type` (duração, folga), `rules`, `busy` (bloqueios, agendamentos não cancelados e `external_busy` como intervalos `[início, fim)`). Saída: `[{ date, times: string[] }]` em UTC ISO, só dias com horário.
- **`free-times.ts`**: `getFreeTimes(typeSlug, deps)`: lê tipo (ativo e online, senão `[]`), settings e agenda no intervalo do horizonte; lança `AgendaUnavailable` quando o banco falha. A leitura padrão (service role, timeout de 3 s) fica em `repository.ts`.
- **`tokens.ts`**: `createBookingToken(secret)` devolve `{ token, hash }`, com `token = base64url(24 bytes aleatórios) + "." + base64url(HMAC-SHA256)` e `hash = sha256(token)`; `verifyBookingToken(token, secret)` devolve o hash ou `null` (comparação em tempo constante). Sem `server-only`, para o e2e criar tokens válidos.
- **`validate.ts`**: zod do passo 4 (nome, WhatsApp, e-mail até 254, aceite), com as mensagens por campo.
- **`book.ts`**: `bookAppointment(input, deps)`: honeypot, validação, rate limit, tipo e modalidade, horário entre os livres do motor (AC 6), modelo pelo slug, tokens, `book_appointment`; `taken` devolve os horários novos. Dependência `onBooked` vazia no E5, para o E6 mandar o e-mail com os tokens.
- **`link.ts`**: `readBookingLink(token, deps)` → `invalid | expired | deadline | reschedule | cancel` com o resumo do agendamento (tipo, modalidade, início), sem dado do paciente; `rescheduleByLink` e `cancelByLink` com as mesmas checagens e a função do banco no fim.
- **`repository.ts`** (`server-only`): leituras da agenda, do modelo e do token; RPCs das 3 funções.
- **`actions.ts`** (`"use server"`): `submitBooking`, `submitReschedule`, `submitCancel`; leem IP e chamam o domínio.

### Rotas e telas

- **`src/components/site/landing-shell.tsx`**: o layout das landings como componente, com `phoneLabel` ("Prefere conversar?" em `/agendar`). `(landing)/layout.tsx` passa a usá-lo; o grupo novo `src/app/(agenda)/layout.tsx` também.
- **`src/app/api/horarios/route.ts`**: `GET ?tipo=<slug>` → `200 { days }` ou `503 { error }`, `Cache-Control: no-store`.
- **`src/components/booking/`** (cliente): `passos.tsx` (lista de 5 passos, `aria-current="step"`, feitos), `tipo-step.tsx`, `modalidade-step.tsx`, `horario-step.tsx` (dias, horários, vazio, erro com "Tentar de novo"; usado também na landing e no reagendar), `dados-step.tsx` (campos, aceite, honeypot; usado também na landing), `confirmacao.tsx`, `fluxo.tsx` (estado dos passos, foco no título, `fetch` dos horários, envio, `taken` volta ao passo 3 com os dados), `cartao-landing.tsx`, `reagendar.tsx`, `cancelar.tsx`.
- **`src/app/(agenda)/agendar/page.tsx`**: lê tipos e settings na requisição, `?tipo` e `?modelo`, `<noscript>` com a linha do WhatsApp.
- **`src/app/(agenda)/agendamento/[token]/page.tsx`** e `not-found.tsx`: `robots: noindex`; `notFound()` antes de qualquer streaming para sair 404.
- **`src/app/(landing)/lp/avaliacao-auditiva/page.tsx`**: o cartão "Escolha um horário" vira `CartaoLanding`, com os horários lidos no servidor.

---

## Data Models

```typescript
type FreeDay = { date: string /* "2026-01-14", Campo Grande */; times: string[] /* UTC ISO */ };

type BookingState =
  | { status: "idle" }
  | { status: "booked"; summary: { type: string; modality: Modality; startsAt: string; email: string; address: string | null } }
  | { status: "invalid"; errors: Partial<Record<"name" | "whatsapp" | "email" | "consent", string>> }
  | { status: "taken"; days: FreeDay[] }
  | { status: "rate_limited" | "error"; message: string };

type LinkView =
  | { kind: "invalid" }               // 404
  | { kind: "expired" | "deadline" }  // sem ação
  | { kind: "reschedule" | "cancel"; appointment: { type: string; modality: Modality; startsAt: string } };
```

Nenhum tipo que sai do servidor para o navegador carrega nome, contato, status ou id de agendamento (BK-02, AC 1).

---

## Error Handling Strategy

| Cenário | Tratamento | O que o visitante vê |
| --- | --- | --- |
| Banco fora ao ler horários | `AgendaUnavailable` → `503` | Passo 3 com "Não conseguimos carregar os horários agora…" e "Tentar de novo" |
| Agenda sem horário no horizonte | `days = []` | "No momento não há horários livres…" com WhatsApp |
| Horário tomado ou fora da grade | `taken` (motor ou `exclusion_violation`) | Passo 3 com horários novos, dados do passo 4 guardados |
| Mais de 5 envios por IP em 1 h | `rate_limited` | "Muitas tentativas…" |
| Robô (honeypot) | nada gravado | Confirmação igual |
| Falha na gravação | `error`, `console.error` | "Não conseguimos concluir agora…" com os dados guardados |
| Token com assinatura errada ou sem hash | `notFound()` | 404 "Este link não é válido…" |
| Token vencido, usado ou agendamento cancelado | `expired` | "Este link não vale mais…" sem ação |
| Menos de 24 h para o horário | `deadline` (página e função do banco) | "Faltam menos de 24 horas…" sem ação |

---

## Risks & Concerns

| Concern | Location (file:line) | Impact | Mitigation |
| --- | --- | --- | --- |
| A confirmação promete "Enviamos a confirmação para <e-mail>", e o e-mail só nasce no E6 | `spec.md` BK-03 AC 10 | Em produção, sem o E6, o paciente não recebe nada | Sem deploy antes do E6 (a Etapa 1 só sobe no E14); `onBooked` já fica no ponto do envio |
| `checkRateLimit` libera o envio quando o banco falha | `src/lib/security/rate-limit.ts:37` | Sem limite durante uma queda do banco | A gravação falha junto com o banco; mesmo comportamento aceito no E3 |
| Sem segredo de token, nada é assinado | `src/env.ts:15` | Agendamento quebra em produção sem a variável | `BOOKING_TOKEN_SECRET` (mínimo 32) obrigatório no esquema do servidor, no `.env.example` e no `.env.local` da CI |
| Testes de agenda dependem do relógio real | `e2e/*.spec.ts` | Horários do e2e mudam com o dia e a hora da execução | O e2e pega os horários da própria API e usa dias distintos por teste; o motor recebe `now` injetado nos unitários |
| Concorrência real não cabe no pgTAP (uma transação) | `supabase/tests/` | AC 4 de BK-07 sem prova de corrida | pgTAP prova a recusa sequencial; um e2e dispara 2 chamadas simultâneas a `book_appointment` e conta 1 linha |
| A grade usa `Intl` para achar o deslocamento do fuso | `src/lib/booking/timezone.ts` | Erro de deslocamento vira horário errado | Unitários com o processo em `UTC` e em `Asia/Tokyo`, e a virada das 20:00 de Campo Grande |

---

## Tech Decisions

| Decision | Choice | Rationale |
| --- | --- | --- |
| Leitura dos horários pelo navegador | Route Handler `GET /api/horarios` com `no-store` | Leitura não é ação; o retry e a volta depois de `taken` pedem leitura a qualquer momento; a e2e consegue pedir direto |
| Conferência do horário na gravação | O motor roda de novo no servidor com dados frescos; a trava do banco decide a corrida | AC 6 sem levar a grade ao banco |
| Tokens não saem para o navegador | `book.ts` entrega os tokens só a `onBooked` | Quem tem o link é quem recebeu o e-mail |
| Link sem rate limit | Não limitado | Sem o segredo, adivinhar um token assinado é inviável; a página não grava nada sem token válido |
| Grupo de rotas `(agenda)` | Layout próprio com o `LandingShell` e "Prefere conversar?" | A captura de `/agendar` tem esse texto e a landing não |
