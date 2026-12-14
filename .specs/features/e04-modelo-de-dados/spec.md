# E4 Modelo de dados Specification

**Approved**: 2026-12-14 - user: "Aceitar as 3" (resposta, por mensagem de outra sessão dele, a "Posso passar que você aceita as 3 e aprova o plano?")

## Problem Statement

O E3 criou só as tabelas da vitrine e dos leads. O resto do site depende de tabelas que ainda não existem: o login da clínica (E7), a agenda online (E5), os e-mails (E6), o admin (E8, E9), o blog (E10, E11) e os depoimentos (E12). O rodapé ainda lê os dados da clínica do arquivo de fallback, porque a view `public_settings` não existe. Este épico cria o banco inteiro da Etapa 1, com RLS em todas as tabelas e a matriz de permissões de `docs/plan/DATA-MODEL.md` coberta por testes, sem nenhuma tela nova.

## Goals

- [ ] Todas as tabelas de `docs/plan/DATA-MODEL.md` existem nas migrations locais, com RLS, e `pnpm db:reset` termina sem erro.
- [ ] Cada linha da matriz RLS (anônimo, recepção, admin) tem um teste pgTAP que passa.
- [ ] O site lê os dados da clínica da view `public_settings`, e as páginas continuam iguais.
- [ ] Dois agendamentos sobrepostos e um depoimento sem autorização são recusados pelo próprio banco.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Telas do admin, login, criação do primeiro usuário admin | E7, E8, E9 (o E4 só cria `profiles` e as funções de papel) |
| Motor de horários livres, fluxo de agendamento e tokens HMAC | E5 (o E4 cria as tabelas e a trava de sobreposição) |
| E-mails de confirmação e lembrete | E6 |
| Editor de artigos, sanitização do HTML, conversão para WebP | E10 (o E4 cria as tabelas e o bucket) |
| Anonimização e exclusão de paciente a pedido (LGPD) | E13 (o E4 cria a coluna `anonymized_at`) |
| Sincronização com o Google Agenda | Etapa 2 (AD-017); o E4 cria `external_busy` vazia |
| Mover as fotos dos modelos de `public/` para o Storage | E9 (AD-028) |
| Banco remoto (projeto Supabase de produção) | Só com autorização explícita; o E4 roda no Supabase local |
| Palestras corporativas, preço, pagamento, prontuário | Fora da versão (CLAUDE.md, AD-002) |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Q33 · Tipos de atendimento: o PRD lista 7, e a AD-013 diz que teleconsulta é modalidade, não tipo. Sobram 6 tipos, e só 4 têm duração aprovada (avaliação auditiva 40 min, adaptação 60 min, retorno e ajuste 30 min, tampão 30 min). Faltam "Seleção e teste de aparelho" e "Manutenção e limpeza" | Criar os 6 tipos. Os 4 da AD-013 ficam agendáveis online. Seleção e teste (60 min) e manutenção e limpeza (30 min) entram só para a agenda interna, não agendáveis online, até a Luciana confirmar as durações. Teleconsulta permitida só em avaliação auditiva e retorno e ajuste | Segue a AD-013 sem inventar o que aparece ao paciente; as duas durações provisórias só valem dentro do admin | y (AD-031) |
| Q34 · Regras da agenda: horário de atendimento, antecedência mínima, prazo para reagendar ou cancelar e intervalo entre horários são pendências da cliente (PRD, "Regras da agenda") | Em `settings`: antecedência mínima de 12 h, reagendar ou cancelar até 24 h antes, horários a cada 30 min, todos editáveis no admin depois. O seed local (só no `pnpm db:reset`, nunca em produção) cria segunda a sexta, 08:00 a 12:00 e 13:30 a 18:00, para o E5 ter com o que testar. Em produção a agenda começa sem regra (nenhum horário livre) até a Luciana cadastrar a dela | Valores comuns em clínica, trocáveis sem código; nenhum horário falso chega ao paciente | y (AD-031) |
| Q35 · `audit_log` guarda o "antes e depois" de cada alteração do admin. Em pacientes, agendamentos e leads isso copiaria nome, WhatsApp e e-mail para o log, e o dado sobreviveria a um pedido de exclusão (LGPD) | Nessas três tabelas o log guarda quem, quando, a ação e os nomes dos campos alterados, sem os valores. Nas demais (settings, posts, modelos, depoimentos, regras da agenda), o antes e depois completo. O log é apagado após 12 meses | Rastreia quem mudou o quê sem duplicar dado pessoal | y (AD-031) |
| Escopo do E4 sobre o E3 | As 5 tabelas do E3 ficam como estão e ganham as políticas de recepção e admin da matriz; `leads` ganha leitura e alteração para a recepção (AD-016) | O E3 só fez a parte do anônimo (AD-027) | y (AD-027) |
| Rate limit | Janela deslizante de 60 minutos (AD-029); `DATA-MODEL.md` é corrigido, porque ainda diz "janela fixa" (AD-008) | Decisão do usuário de 2026-12-14 | y (AD-029) |
| Linha de `settings` em produção | A migration cria a linha única com os dados de `src/content/site.ts` (já aprovados no E2) e `notification_email` igual ao e-mail da clínica; `geo_lat` e `geo_lng` vazios | Sem a linha, o rodapé cairia no fallback para sempre; os dados já estão no site | y (padrão técnico) |
| Leitura pública dos dados da clínica | View `public_settings` com os campos públicos; `crfa` só sai quando `show_crfa` está ligado | DATA-MODEL.md e AD-006 | y (AD-006) |
| Limpeza automática | Job diário no `pg_cron`: apaga `rate_limits` com mais de 1 dia e `booking_tokens` vencidos há mais de 30 dias | DATA-MODEL.md pede limpeza diária; tokens vencidos não servem para nada | y (padrão técnico) |
| Trava de sobreposição | Nenhum par de agendamentos com status diferente de `cancelado` pode ter `[starts_at, ends_at)` sobreposto; horários encostados (um termina às 09:00 e o outro começa às 09:00) são aceitos | AD-005; agenda única da clínica | y (AD-005) |
| Bucket `media` | Leitura pública; só o admin envia, troca ou apaga | DATA-MODEL.md (matriz) | y (padrão técnico) |
| Busca do blog | Coluna `search` gerada em `posts` com a configuração `portuguese` sobre título, resumo e texto | DATA-MODEL.md | y (padrão técnico) |

**Open questions:** none - Q33 a Q35 respondidas em 2026-12-14 ("Aceitar as 3"), registradas em AD-031.

---

## User Stories

### P1: Papéis de acesso ⭐ MVP

**User Story**: Como clínica, quero que só a Luciana e a recepção entrem no admin, cada uma com o que lhe cabe.

**Why P1**: Toda política RLS da área restrita depende de saber o papel de quem está logado (AD-016).

**Acceptance Criteria**:

1. The database SHALL have a role type with exactly the values `admin` and `recepcao` and a table `profiles` with one row per admin user.
2. WHILE the session is anonymous the functions `is_staff()` and `is_admin()` SHALL both return `false`.
3. WHILE the session belongs to a `recepcao` profile `is_staff()` SHALL return `true` and `is_admin()` SHALL return `false`.
4. WHILE the session belongs to an `admin` profile `is_staff()` and `is_admin()` SHALL both return `true`.
5. WHILE the session belongs to a logged-in user with no profile `is_staff()` and `is_admin()` SHALL both return `false`.
6. WHILE the session belongs to a `recepcao` profile the database SHALL let it read only its own profile row and SHALL reject any change to `profiles`.

**Independent Test**: pgTAP com sessões de anônimo, usuário sem perfil, recepção e admin.

---

### P1: Dados da clínica no banco ⭐ MVP

**User Story**: Como clínica, quero mudar telefone, endereço e regras da agenda sem pedir à Onbind.

**Why P1**: AD-006; o rodapé, o WhatsApp e o motor de agenda leem daqui.

**Acceptance Criteria**:

1. The table `settings` SHALL hold exactly one row, and IF a second row is inserted THEN the database SHALL reject it.
2. The migration SHALL create that row with the values of `src/content/site.ts`, `booking_min_notice_hours` 12, `reschedule_deadline_hours` 24 and `slot_step_minutes` 30.
3. WHILE the session is anonymous the view `public_settings` SHALL return the public fields of `settings` and SHALL return `crfa` as null unless `show_crfa` is true.
4. WHILE the session is anonymous the database SHALL not return any row of `settings` directly.
5. WHILE the session belongs to a `recepcao` profile the database SHALL let it read `settings` and SHALL reject any update.
6. WHEN the site renders the footer THEN it SHALL show the values read from `public_settings`.

**Independent Test**: pgTAP de `settings` e da view; teste do leitor de settings contra o banco local.

---

### P1: Registro de alterações ⭐ MVP

**User Story**: Como clínica, quero saber quem mudou o quê no admin.

**Why P1**: RT-10; rastreabilidade das mudanças em agenda, conteúdo e regras.

**Acceptance Criteria**:

1. WHEN a staff session inserts, updates or deletes a row in `settings`, `posts`, `hearing_aid_models`, `testimonials`, `availability_rules`, `blocks`, `appointment_types`, `patients`, `appointments` or `leads` THEN the database SHALL write one `audit_log` row with the actor, the action, the table and the row id.
2. WHERE the table is `patients`, `appointments` or `leads` the `audit_log` row SHALL hold only the names of the changed columns, never their values.
3. WHERE the table is any other audited table the `audit_log` row SHALL hold the values before and after the change.
4. The database SHALL reject any update or delete of an `audit_log` row by any session except the cleanup job.
5. WHILE the session belongs to an `admin` profile the database SHALL let it read `audit_log`, and WHILE it belongs to `recepcao` or is anonymous it SHALL return no row.
6. WHEN the daily cleanup runs THEN the database SHALL delete `audit_log` rows older than 12 months.

**Independent Test**: pgTAP que altera uma linha de cada tabela auditada e confere a linha do log.

---

### P1: Blog no banco ⭐ MVP

**User Story**: Como clínica, quero guardar artigos, categorias e imagens para publicar no blog.

**Why P1**: Base do E10 e do E11 (BL-01 a BL-08).

**Acceptance Criteria**:

1. The database SHALL have the tables `categories`, `tags`, `posts`, `post_tags`, `post_models` and `media`, and a public storage bucket `media`.
2. WHILE the session is anonymous the database SHALL return a post only when its status is `published` and its `published_at` is not after the current time.
3. WHILE the session is anonymous the database SHALL return `post_tags` and `post_models` rows only for posts it can read.
4. IF a post is saved with status `published` or `scheduled` and no `published_at` THEN the database SHALL reject it.
5. IF a `media` row is saved with an empty `alt` THEN the database SHALL reject it.
6. WHILE the session is anonymous or `recepcao` the database SHALL reject any upload to the bucket `media`, and WHILE it is `admin` it SHALL accept it.
7. WHEN a post is saved THEN its `search` column SHALL match a Portuguese search for a word of its title.

**Independent Test**: pgTAP de posts publicados, agendados e rascunhos com relógios diferentes.

---

### P1: Agenda no banco ⭐ MVP

**User Story**: Como clínica, quero tipos de atendimento, horários, bloqueios, pacientes e agendamentos guardados com segurança.

**Why P1**: Base do E5 (AG-01 a AG-08).

**Acceptance Criteria**:

1. The database SHALL have the tables `appointment_types`, `availability_rules`, `blocks`, `external_busy`, `patients`, `appointments` and `booking_tokens`.
2. IF two appointments whose status is not `cancelado` have overlapping `[starts_at, ends_at)` ranges THEN the database SHALL reject the second one.
3. WHEN one appointment ends exactly when another starts THEN the database SHALL accept both.
4. WHEN an appointment is changed to `cancelado` THEN the database SHALL accept a new appointment in the same range.
5. IF an appointment, a block or an availability rule ends at or before its start THEN the database SHALL reject it.
6. IF an availability rule has a weekday outside 0 to 6 THEN the database SHALL reject it.
7. The table `patients` SHALL have no column for clinical data, and SHALL require `consent_at`.
8. WHILE the session is anonymous the database SHALL return only the appointment types that are active and bookable online, and no row of `availability_rules`, `blocks`, `external_busy`, `patients`, `appointments` or `booking_tokens`.
9. WHILE the session belongs to a `recepcao` profile the database SHALL let it read, insert and update patients and appointments, read, insert, update and delete blocks, read availability rules and appointment types, and SHALL reject any change to them.
10. The database SHALL return no row of `booking_tokens` to any session except the service role.

**Independent Test**: pgTAP da trava de sobreposição e da matriz da agenda.

---

### P1: Depoimentos com autorização ⭐ MVP

**User Story**: Como clínica, quero que nenhum depoimento entre no site sem autorização registrada.

**Why P1**: CFFa e AD-004 do plano; regra do CLAUDE.md.

**Acceptance Criteria**:

1. IF a testimonial is saved with `authorization_on_file` not true or without `authorization_date` THEN the database SHALL reject it.
2. WHILE the session is anonymous the database SHALL return only testimonials with `is_visible` true.
3. WHILE the session belongs to a `recepcao` profile the database SHALL let it read testimonials and SHALL reject any change.

**Independent Test**: pgTAP de insert sem autorização e de leitura anônima.

---

### P1: Matriz de permissões completa ⭐ MVP

**User Story**: Como clínica, quero ter certeza de que nenhum dado vaza para quem não deve vê-lo.

**Why P1**: RT-10; LGPD.

**Acceptance Criteria**:

1. Every table in the `public` schema SHALL have row level security enabled.
2. For each table and each of the sessions anonymous, `recepcao` and `admin`, the database SHALL allow exactly the reads and writes of the RLS matrix in `docs/plan/DATA-MODEL.md`, and SHALL reject the rest.
3. WHILE the session belongs to a `recepcao` profile the database SHALL let it read the catalog tables and SHALL reject any change to them (AD-016).
4. WHILE the session belongs to a `recepcao` profile the database SHALL let it read and update leads and SHALL reject inserts and deletes.
5. The anonymous session SHALL have no insert, update or delete policy on any table.

**Independent Test**: `pnpm db:test`, um teste por célula da matriz.

---

### P1: Seed navegável ⭐ MVP

**User Story**: Como quem desenvolve, quero que `pnpm db:reset` deixe o site navegável e o E5 testável.

**Why P1**: E4-10.

**Acceptance Criteria**:

1. WHEN `pnpm db:reset` runs THEN the seed SHALL create the 6 blog categories of AD-014, the appointment types of Q33, the availability rules of Q34 and keep the 8 models and 3 apps of the E3.
2. WHEN `pnpm db:reset` runs THEN every public page of the site SHALL still respond 200.

**Independent Test**: `pnpm db:reset` seguido da suíte e2e.

---

### P2: Limpeza automática

**User Story**: Como clínica, quero que dados temporários não se acumulem no banco.

**Why P2**: DATA-MODEL.md ("limpeza diária") e LGPD (guardar só o necessário).

**Acceptance Criteria**:

1. The database SHALL schedule one daily cleanup job.
2. WHEN the cleanup runs THEN it SHALL delete `rate_limits` rows older than 1 day and `booking_tokens` expired more than 30 days before.
3. WHEN the cleanup runs THEN it SHALL keep `rate_limits` rows from the last hour and unexpired `booking_tokens`.

**Independent Test**: pgTAP que chama a função de limpeza com linhas velhas e novas.

---

## Edge Cases

- IF a staff session tries to set `is_featured` on a fourth model THEN the database SHALL reject it, as it does for the service role (E3).
- IF a profile is deleted while its user still exists THEN `is_staff()` SHALL return `false` for that user.
- WHEN `published_at` is exactly the current time THEN the anonymous session SHALL read the post.
- IF an appointment overlaps a `cancelado` one THEN the database SHALL accept it.

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| DB-01 | P1: Papéis de acesso | Tasks | Pending |
| DB-02 | P1: Dados da clínica no banco | Tasks | Pending |
| DB-03 | P1: Registro de alterações | Tasks | Pending |
| DB-04 | P1: Blog no banco | Tasks | Pending |
| DB-05 | P1: Agenda no banco | Tasks | Pending |
| DB-06 | P1: Depoimentos com autorização | Tasks | Pending |
| DB-07 | P1: Matriz de permissões completa | Tasks | Pending |
| DB-08 | P1: Seed navegável | Tasks | Pending |
| DB-09 | P2: Limpeza automática | Tasks | Pending |

**Coverage:** 9 total, 0 mapped to tasks, 9 unmapped ⚠️ (tasks depois da aprovação)

## Sources

- `docs/plan/DATA-MODEL.md`: tabelas, papéis, matriz RLS e relações.
- `docs/plan/PLAN.md` (E4-01 a E4-10): ordem e aceites de cada tarefa.
- `docs/PRD.md`: Módulo Agenda (AG-01 a AG-08), Módulo Blog, RT-10, LGPD e pendências da cliente.
- `.specs/STATE.md`: AD-002, AD-004, AD-005, AD-006, AD-013, AD-014, AD-016, AD-017, AD-027, AD-028, AD-029.

---

## Success Criteria

- [ ] `pnpm db:test` cobre cada célula da matriz RLS e passa.
- [ ] `pnpm db:reset` seguido da suíte e2e passa sem mudança visível nas páginas.
