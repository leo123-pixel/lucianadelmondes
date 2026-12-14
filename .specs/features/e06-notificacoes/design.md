# E6 Notificações Design

**Spec**: `.specs/features/e06-notificacoes/spec.md` (aprovado em 2026-12-14)
**Status**: Approved (abordagem A, 2026-12-14, AD-035)
**Decisões**: AD-001 (Resend), AD-004 (fuso), AD-006 (settings com reserva em `content/site.ts`), AD-019 (logotipo textual), AD-024 (textos para a Luciana revisar), AD-034 (Q41 a Q44).
**Lições confirmadas**: L-012 (critério de página provado na página real), L-013, L-017, L-018.

---

## Architecture Overview

### Abordagens

| | Como o e-mail é montado | Prós | Contras |
| --- | --- | --- | --- |
| **A (recomendada)** | Componentes do React Email (`@react-email/components` 1.0.12) e `render` (`@react-email/render` 2.3.2), que devolve o HTML e o texto puro do mesmo componente; envio pelo SDK oficial `resend` (6.45.0) | Tabelas e estilos em linha que os clientes de e-mail aceitam (Outlook, Gmail); o texto puro sai do mesmo conteúdo, então HTML e texto não divergem (NT-01 AC 3); o JSX escapa o que o visitante digitou (AC 9); o SDK fixa os nomes dos campos da API da Resend | 2 dependências novas de produção, mais o `resend` |
| B | JSX nosso com `renderToStaticMarkup` de `react-dom/server`, importado de forma dinâmica (testado numa rota do Next 16: funciona e escapa), e uma função de texto puro por e-mail | Nenhuma dependência de template | Tabelas e compatibilidade com clientes de e-mail escritas à mão; duas fontes do mesmo conteúdo (HTML e texto) que podem divergir |
| C | Modelos em string com escape manual | Nenhuma dependência | Escape manual é onde nasce injeção de HTML; duas fontes do mesmo conteúdo |

Sigo a A. O escape fica com o React nas duas primeiras; a A é a única em que o texto puro nasce do mesmo componente.

```mermaid
sequenceDiagram
  participant N as Navegador
  participant S as Server Action (agendar, reagendar, cancelar, lead)
  participant D as Domínio (book, link, create-lead)
  participant DB as Postgres
  participant E as notify (src/lib/notifications)
  participant M as Mailer
  participant P as Resend ou Mailpit
  N->>S: envio do formulário
  S->>D: dados + hooks de aviso
  D->>DB: grava (função do banco)
  DB-->>D: ok
  D->>E: evento com os tokens em texto
  E->>M: e-mail ao paciente
  M->>P: envio
  P-->>M: id ou falha
  E->>M: aviso à clínica (com "O e-mail ao paciente não foi enviado." se falhou)
  E-->>D: { emailSent }
  D-->>S: estado com emailSent
  S-->>N: confirmação com a frase do e-mail ou a do WhatsApp (Q41)

  participant C as Vercel Cron
  C->>S: GET /api/cron/lembretes (Bearer CRON_SECRET)
  S->>DB: claim_reminders(início, fim de amanhã em Campo Grande)
  DB-->>S: agendamentos marcados nesta rodada
  S->>M: um lembrete por agendamento
  S->>DB: release_reminder(id) quando o envio falha
```

O e-mail sai depois de o banco confirmar a gravação, na mesma requisição, porque só ela tem os tokens em texto. Nenhuma falha de envio desfaz o que foi gravado.

---

## Code Reuse Analysis

| Existente | Local | Uso |
| --- | --- | --- |
| Hooks do E5 | `src/lib/booking/book.ts` (`onBooked`), `src/lib/booking/link.ts` (`onRescheduled`, `onCancelled`) | passam a devolver `{ emailSent }`; o evento ganha o que o e-mail e o aviso precisam |
| Datas de Campo Grande | `src/lib/booking/timezone.ts` | `formatLongDateTime`, `formatTime`, `localDate`, `addDays`, `localToUtc` (janela de amanhã do lembrete) |
| Settings e reserva | `src/lib/settings.ts`, `src/content/site.ts` | endereço, WhatsApp, fixo, CNPJ e nome; `SITE` quando o banco falha (AD-006) |
| Links | `src/content/site.ts` (`phoneHref`), `src/components/site/whatsapp-link.tsx` (formato do `wa.me`) | links de WhatsApp e do fixo no rodapé do e-mail |
| Termos proibidos | `src/lib/compliance/forbidden-terms.ts` | teste de cada e-mail (NT-01 AC 6) |
| Cliente service role | `src/lib/supabase/service.ts` | `settings.notification_email`, leitura do token com o paciente e RPCs do lembrete |
| Ambiente | `src/env.ts` | `RESEND_API_KEY`, `EMAIL_FROM`, `CRON_SECRET` já existem; entra `MAILPIT_URL` |
| Helper do e2e | `e2e/db.ts` | cria agendamentos e tokens; ganha `e2e/mailpit.ts` para ler a caixa |

---

## Components

### Banco (só local)

| Migration | Conteúdo |
| --- | --- |
| `0021_notificacoes.sql` | `reschedule_appointment` recriada com a mesma assinatura: além do que já faz, zera `reminder_sent_at` (NT-06 AC 7) e devolve `sequence` (número de reagendamentos: tokens de reagendar do agendamento menos 1) para o `.ics`. `claim_reminders(p_from timestamptz, p_to timestamptz)`: um só `update appointments set reminder_sent_at = now() where status = 'confirmado' and reminder_sent_at is null and starts_at >= p_from and starts_at < p_to and o paciente tem e-mail ... returning` id, início, fim, modalidade, tipo e nome e e-mail do paciente; a trava de linha do `update` faz a segunda rodada concorrente não achar a linha (NT-06 AC 4). `release_reminder(p_id uuid, p_claimed_at timestamptz)`: volta `reminder_sent_at` a `null` só se ainda for o valor marcado (AC 5). Execução só do `service_role` |

`pnpm db:types` regenera `src/lib/supabase/types.ts`.

### Envio (`src/lib/email/`)

- **`mailer.ts`** (`server-only` fica na fábrica, não nos tipos): `type Mail = { to; subject; html; text; replyTo; attachments?: { filename; content: string /* base64 */; contentType }[] }`; `type SendResult = { ok: true; id } | { ok: false; reason }`; `createMailer(env, fetchImpl?)`:
  - `RESEND_API_KEY` e `EMAIL_FROM` → SDK `resend` (`emails.send` com `from`, `to`, `subject`, `html`, `text`, `replyTo`, `attachments`); a resposta com `error` vira falha.
  - senão `MAILPIT_URL` e `EMAIL_FROM` → `POST <MAILPIT_URL>/api/v1/send` com `From`, `To`, `ReplyTo`, `Subject`, `Text`, `HTML`, `Attachments` (verificado na versão 1.31.3 que o Supabase local roda).
  - senão → `{ ok: false, reason: "not_configured" }`.
  - Nunca lança: exceção e resposta não 2xx viram `{ ok: false }`.
- **`log.ts`**: `logEmail(kind, recordId, result)` escreve só o tipo (`confirmacao`, `aviso-agendamento`, `lembrete`, ...), o id do registro e `ok`/motivo; nunca nome, e-mail ou WhatsApp (NT-01 AC 8).
- **`ics.ts`**: `buildIcs({ id, startsAt, endsAt, typeName, location, sequence, now })` devolve o texto RFC 5545: `VCALENDAR` com `PRODID`, `METHOD:PUBLISH`, um `VEVENT` com `UID`, `DTSTAMP`, `DTSTART`, `DTEND` (UTC), `SEQUENCE`, `SUMMARY`, `LOCATION`; CRLF, dobra em 75 octetos (UTF-8 contado em bytes), escape de `\`, `;`, `,` e quebra de linha.
- **`moldura.tsx`**: `Moldura({ settings, preview, children })` com `Html lang="pt-BR"`, `Head`, `Preview`, `Body`, `Container`; logotipo textual "PLENITUDE" e "CENTRO AUDITIVO" em serifada caixa alta (`Cinzel, Georgia, 'Times New Roman', serif`, sem negrito); rodapé com endereço, link do WhatsApp (`https://wa.me/<whatsapp>`), link do fixo (`tel:`) e a linha de identificação, tudo de `settings`. Cores do Manual: fundo off-white `#f3f3f2`, texto grafite `#1d1d1c`, títulos e links em bronze `#8c6a2e` (o ouro só aparece como filete, nunca como texto); texto de leitura 18 px, linha 1.6.
- **`render.ts`**: `renderEmail(element)` → `{ html, text }` com `render(element)` e `render(element, { plainText: true })`.
- **`paciente.tsx`**: `confirmacaoEmail`, `reagendamentoEmail`, `cancelamentoEmail`, `lembreteEmail`; cada uma recebe dados já formatados e `settings`, e devolve `{ subject, html, text }`. Um bloco `Local` compartilhado mostra endereço e "Ver no mapa" (`https://www.google.com/maps/search/?api=1&query=<endereço codificado>`) ou a frase da teleconsulta. "Olá, <primeiro nome>." usa a primeira palavra do nome.
- **`clinica.tsx`**: `avisoAgendamento`, `avisoReagendamento`, `avisoCancelamento`, `avisoLead`; corpo com os dados do critério e, com `patientEmailSent: false`, a linha "O e-mail ao paciente não foi enviado."; assuntos sem dado pessoal (NT-05 AC 7).

### Avisos (`src/lib/notifications/`)

- **`settings.ts`** (`server-only`): `emailSettings()` lê de `settings` (service role, 3 s) os dados públicos, `email` e `notification_email`; numa falha usa `SITE` e o endereço padrão da migration 0008 (edge case de settings).
- **`notify.ts`**: `notifyBooked(event, deps)`, `notifyRescheduled(event, deps)`, `notifyCancelled(event, deps)`, `notifyLead(event, deps)`; deps `{ mailer, settings, siteUrl, now }`. Monta e manda o e-mail ao paciente, depois o aviso à clínica com o resultado; devolve `{ emailSent }` (o lead não tem e-mail ao paciente). Cada envio passa por `logEmail`. Nunca lança.
- **`lembretes.ts`**: `sendReminders(now, deps)`: janela = o dia seguinte de Campo Grande (`localToUtc(addDays(localDate(now), 1), "00:00")` até o dia depois); `claim_reminders`; um lembrete por linha; na falha `release_reminder`; devolve `{ sent }`.
- **`repository.ts`** (`server-only`): RPCs `claim_reminders` e `release_reminder`.

### Mudanças no E5 e no E3

- **`book.ts`**: `BookedEvent` ganha `endsAt`, `whatsapp`, `source`, `utm`, `interestModelName`; `onBooked` devolve `{ emailSent }`; `BookingSummary` ganha `emailSent` (o honeypot devolve `true`, a mesma tela de sempre). `repo.book` devolve também `endsAt` (a função já o devolve) e `activeModelId` passa a `activeModel` (`{ id, name }`).
- **`link.ts`**: `TokenRow` ganha `appointment.id`, `appointment.endsAt` e `contact` (`name`, `email`, `whatsapp`), lidos pelo repositório; `contact` não entra em `LinkView` (BK-06 AC 9 segue valendo). `onRescheduled` recebe o horário antigo, o novo, `endsAt`, `sequence` e os tokens; `onCancelled` recebe o agendamento e o contato; ambos devolvem `{ emailSent }`. `LinkActionState` `rescheduled` e `cancelled` ganham `emailSent`. `repo.reschedule` devolve `{ status, sequence?, endsAt? }`.
- **`create-lead.ts`**: dependência `onCreated?(event)` chamada só depois do `insert` (nem no honeypot, nem no duplicado); o evento leva nome, WhatsApp, modelo (nome lido pelo id), origem, página, UTM e `now`. Falha não muda o estado.
- **`actions.ts`** (agenda e lead): montam `createMailer(getServerEnv())`, `emailSettings` e os hooks de `notify.ts`.
- **Telas**: `confirmacao.tsx` troca a frase pelo `emailSent` (NT-03 AC 7 e 8); `reagendar.tsx` e `cancelar.tsx` acrescentam a frase de Q41 quando `emailSent` é `false` (NT-04 AC 4).

### Rotas e configuração

- **`src/app/api/cron/lembretes/route.ts`**: `GET`; sem `CRON_SECRET`, sem cabeçalho ou com segredo diferente (comparação em tempo constante) → `401 { error }` sem tocar no banco; senão `200 { sent }`. `dynamic` por requisição, `Cache-Control: no-store`.
- **`vercel.json`**: `"crons": [{ "path": "/api/cron/lembretes", "schedule": "0 14 * * *" }]` (NT-06 AC 9). O `git.deploymentEnabled.main: false` continua.
- **`src/env.ts`**: `MAILPIT_URL` opcional (`z.url()`); `.env.example` com a explicação ("só local e testes; nunca em produção"); `ci.yml` grava `MAILPIT_URL`, `EMAIL_FROM` e `CRON_SECRET` no `.env.local` do e2e (o `supabase status -o env` já expõe `MAILPIT_URL`).
- **Documentação**: `docs/plan/ROUTES.md` tira `/agendamento/[token]/ics` e põe `/api/cron/lembretes`; `docs/plan/DATA-MODEL.md` registra as 2 funções novas e a mudança em `reschedule_appointment`.

---

## Data Models

```typescript
type SendResult = { ok: true; id: string } | { ok: false; reason: string };

type BookedEvent = {
  appointmentId: string; typeName: string; modality: Modality;
  startsAt: string; endsAt: string;
  name: string; email: string; whatsapp: string;
  source: BookingSource; utm: Record<string, string>; interestModelName: string | null;
  rescheduleToken: string; cancelToken: string;
};

type RescheduledEvent = LinkAppointment & {
  appointmentId: string; previousStartsAt: string; endsAt: string; sequence: number;
  contact: { name: string; email: string; whatsapp: string };
  rescheduleToken: string; cancelToken: string;
};

type BookingSummary = { modality: Modality; startsAt: string; email: string; emailSent: boolean };
type LinkActionState =
  | { status: "rescheduled"; startsAt: string; emailSent: boolean }
  | { status: "cancelled"; emailSent: boolean }
  | /* demais estados do E5, sem mudança */;

type ClaimedReminder = {
  id: string; startsAt: string; endsAt: string; claimedAt: string;
  modality: Modality; typeName: string; name: string; email: string;
};
```

Nenhum tipo que vai ao navegador ganha dado do paciente além do e-mail que ele mesmo digitou (já presente no E5).

---

## Error Handling Strategy

| Cenário | Tratamento | O que o visitante vê |
| --- | --- | --- |
| Resend recusa ou fora do ar | `{ ok: false }`, `logEmail` sem dado pessoal | Frase de Q41 na confirmação, no reagendar ou no cancelar; o aviso à clínica diz "O e-mail ao paciente não foi enviado." |
| Nenhum envio configurado | `{ ok: false, reason: "not_configured" }` | Igual ao anterior |
| Aviso à clínica falha | `logEmail`; nada muda no estado | Mesma tela de quando sai (NT-05 AC 6) |
| `settings` não lido | `SITE` e o endereço padrão de aviso | Nada muda |
| Lembrete falha | `release_reminder`; a próxima rodada do dia manda | (cron) `sent` conta só os enviados |
| Cron sem segredo ou com segredo errado | `401`, nada lido | (cron) |
| Banco fora durante o cron | `500 { error }` sem dado; nada marcado | (cron) a Vercel registra a falha |
| Exceção dentro de `notify` | capturada; `{ emailSent: false }` | Frase de Q41 |

---

## Risks & Concerns

| Concern | Location (file:line) | Impact | Mitigation |
| --- | --- | --- | --- |
| O spec diz "SMTP para o Mailpit" (NT-01 AC 2); o design usa a API HTTP de envio do Mailpit | `spec.md:68` | O critério escrito não bate com o envio | Aprovado em 2026-12-14 (AD-035): o texto do AC 2 passa a "SHALL send through the local Mailpit send API". A API HTTP dispensa uma biblioteca SMTP (nodemailer) que não iria a produção |
| Lead sem modelo ("Ainda não sei"): o spec só define "Novo interesse: <model name>" | `spec.md:147`, `src/components/vitrine/lead-form.tsx:86` | Assunto sem nome de modelo | Proposta: "Novo interesse: sem modelo escolhido" (texto para a Luciana revisar, AD-024); aprovado em 2026-12-14 (AD-035) |
| `@react-email/render` usa `react-dom/server`, que o Next recusa em import estático no App Router | `src/lib/email/render.ts` | Build quebrado | T4 roda `pnpm build` com o `render` chamado de uma Server Action; o `render` 2.x importa `react-dom/server` de forma dinâmica, como o teste da rota temporária provou funcionar |
| e2e em paralelo lendo a mesma caixa do Mailpit | `e2e/mailpit.ts` | Um teste lê o e-mail de outro ou apaga o dele | Busca por destinatário único por teste (e-mail aleatório) e, nos avisos da clínica, pelo nome único do paciente; nenhum teste apaga a caixa inteira, só as mensagens que achou |
| O cron manda lembrete de todo agendamento de amanhã, inclusive os de outros testes | `e2e/lembretes.spec.ts` | Um teste de agendamento pode receber um lembrete a mais | Os testes de e-mail filtram pelo assunto; o e2e do lembrete confere só os seus agendamentos e o `reminder_sent_at` deles, não o total |
| Falha de envio (Q41) não se reproduz no servidor do e2e, que tem o Mailpit configurado | `e2e/*.spec.ts` | A frase de Q41 não é vista na página real | Provada no componente real (Testing Library) e no domínio; o e2e prova o caminho do envio. Desvio da L-012 registrado aqui |
| `.env.local` precisa de `MAILPIT_URL`, `EMAIL_FROM` e `CRON_SECRET` para o e2e | `.env.local` (não versionado), `.github/workflows/ci.yml:67` | e2e sem e-mail localmente | T2 acrescenta as três ao `.env.local` local (valor do segredo gerado, nunca impresso) e à CI |
| `MAILPIT_URL` em produção mandaria e-mail para lugar nenhum | `src/env.ts` | Paciente sem e-mail | Resend tem precedência; `.env.example` diz que é só local; o deploy (E14) confere a lista de variáveis |
| Remetente da Resend exige domínio verificado | E0-13 | Sem domínio, a Resend recusa | Fora do E6 (sem deploy); até lá a falha cai em Q41 |

---

## Tech Decisions

| Decision | Choice | Rationale |
| --- | --- | --- |
| Envio local | API HTTP `POST /api/v1/send` do Mailpit, com a variável `MAILPIT_URL` | O Supabase local já roda o Mailpit; nenhuma dependência só de teste em produção; o e2e lê pela mesma API |
| SDK da Resend em vez de `fetch` | `resend` 6.45.0 | Os nomes dos campos (`replyTo`, `attachments`) ficam com o SDK; o teste unitário troca o `fetch` global e confere o corpo enviado a `api.resend.com/emails` |
| Hooks devolvem `{ emailSent }` | Sim | A tela precisa saber se o e-mail saiu (Q41) sem o domínio conhecer o envio |
| Idempotência do lembrete | `update ... where reminder_sent_at is null returning` antes do envio | Atômico no Postgres, sem tabela nova; a falha desfaz só a própria marca |
| Janela do lembrete | Calculada em TypeScript (`timezone.ts`) e passada ao banco | Mesma regra de fuso do E5, testada com o fuso do processo trocado |
| `SEQUENCE` do `.ics` | Devolvida por `reschedule_appointment` | Sem coluna nova; o número de tokens de reagendar já conta os reagendamentos |
