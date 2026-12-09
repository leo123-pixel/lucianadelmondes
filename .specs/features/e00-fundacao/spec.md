# E0 Fundação Specification

**Approved**: 2026-12-09 - user: "ok para as recomendações, pode seguir"

## Problem Statement

O repositório tem só documentação. Antes de qualquer página, a Onbind precisa de um projeto que compila, testa e publica sozinho, com banco local igual ao remoto. Sem isso, cada épico seguinte reinventa o ambiente e o gate da skill não tem o que rodar.

## Goals

- [ ] Um PR com teste vermelho fica bloqueado na CI.
- [ ] Um PR verde ganha URL de preview na Vercel.
- [ ] `supabase start` e `supabase test db` funcionam do zero em menos de 10 minutos numa máquina nova.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Tabelas e políticas RLS | E4 Modelo de dados |
| Tokens visuais e componentes | E1 Design system |
| Monitoramento de erros (Sentry ou similar) | Não pedido no PRD; reavaliar no lançamento |
| Palestras corporativas | Fora desta versão por decisão da cliente |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Gerenciador de pacotes | pnpm | Rápido e com lockfile determinístico; a Vercel suporta | y |
| Ferramentas de teste (Q3) | Vitest, Testing Library, Playwright, pgTAP via `supabase test db` | Cobrem unidade, e2e, varredura CFFa, axe e RLS | y (AD-009) |
| Versão do Next.js | Última estável no momento do `create-next-app` | Prompt não fixa versão | y |
| Repositório remoto (Q1) | `plenitude-centro-auditivo`, privado, na organização da Onbind | PRD RT-01: "repositório no GitHub da Onbind". O nome está aceito; a criação depende da Onbind | y (criação pendente, Q1) |
| Titular das contas (Q4) | Organização da Onbind, clínica como membro | Facilita operação e transferência | y (AD-010) |
| CI | GitHub Actions | Repositório no GitHub | y (PRD RT-01) |
| Estrutura de pastas | `src/` com `app/`, `components/`, `content/`, `lib/`, `emails/` (ver `docs/plan/ROUTES.md`) | Separa rotas de lógica testável | y |

**Open questions:** none - all resolved or logged above. As tarefas que precisam do GitHub remoto e das contas ficam na última fase e só rodam com elas.

---

## User Stories

### P1: Projeto que compila e checa a si mesmo ⭐ MVP

**User Story**: Como desenvolvedor da Onbind, quero um app Next.js com lint, formatação, typecheck e testes para que cada tarefa tenha um gate objetivo.

**Why P1**: Sem gate, nenhuma tarefa da skill pode ser concluída.

**Acceptance Criteria**:

1. The system SHALL compile with `pnpm build` exiting 0 on a clean clone.
2. The system SHALL run TypeScript with `strict: true` and `pnpm typecheck` exiting 0.
3. WHEN `pnpm lint` runs on code with a lint error THEN the command SHALL exit non-zero.
4. WHEN `pnpm format:check` runs on a file outside the Prettier format THEN the command SHALL exit non-zero.
5. WHEN `pnpm test` runs THEN Vitest SHALL execute every `*.test.ts(x)` under `src/`.
6. WHEN `pnpm test:e2e` runs THEN Playwright SHALL execute every spec under `e2e/` against a production build.

**Independent Test**: clonar, `pnpm install`, rodar os seis comandos e ver os resultados esperados.

---

### P1: Variáveis de ambiente validadas ⭐ MVP

**User Story**: Como desenvolvedor, quero saber no boot qual variável falta para não descobrir em produção.

**Why P1**: Chaves do Supabase e da Resend mal configuradas quebram agendamento e e-mail em silêncio.

**Acceptance Criteria**:

1. IF a required environment variable is missing THEN the app SHALL fail at startup with a message naming that variable.
2. The system SHALL keep `SUPABASE_SERVICE_ROLE_KEY` importable only from server modules, and importing it from a Client Component SHALL fail the build.
3. The repository SHALL contain `.env.example` listing every variable with a comment and no real value.

**Independent Test**: apagar uma variável do `.env.local` e ver o erro com o nome dela.

---

### P1: Banco local e testes de banco ⭐ MVP

**User Story**: Como desenvolvedor, quero o Supabase rodando localmente com migrations versionadas e testes pgTAP.

**Why P1**: RLS é requisito de segurança testado (prompt, seção 6).

**Acceptance Criteria**:

1. WHEN `supabase start` runs on a clean clone THEN the local stack SHALL apply every file in `supabase/migrations` in order.
2. WHEN `supabase test db` runs THEN the system SHALL execute every pgTAP file in `supabase/tests` and exit non-zero on any failure.
3. The repository SHALL generate database types into `src/lib/supabase/types.ts` with one script, `pnpm db:types`.

**Independent Test**: `supabase start`, `supabase test db` com um teste de exemplo verde.

---

### P1: CI que bloqueia ⭐ MVP

**User Story**: Como Onbind, quero que todo PR rode lint, typecheck, testes, testes de banco e build antes do merge.

**Why P1**: Garante a definição de pronto sem depender de memória.

**Acceptance Criteria**:

1. WHEN a pull request is opened or updated THEN GitHub Actions SHALL run lint, typecheck, unit tests, database tests, build and e2e tests.
2. IF any of those jobs fails THEN the pull request SHALL show a failing required check.
3. WHEN a commit lands on `main` THEN the CI SHALL apply pending migrations to the remote Supabase project.

**Independent Test**: abrir um PR com um teste quebrado e ver o check vermelho.

---

### P1: Deploy, domínio e e-mail ⭐ MVP

**User Story**: Como Onbind, quero preview por PR e produção no domínio da clínica, com e-mail saindo do domínio.

**Why P1**: RT-02 e base para as notificações (E6).

**Acceptance Criteria**:

1. WHEN a pull request is opened THEN Vercel SHALL publish a preview URL for it.
2. WHEN a request reaches `plenitudecentroauditivo.com.br` THEN the server SHALL answer with a 308 to `https://www.plenitudecentroauditivo.com.br` and the same path.
3. The production site SHALL be served only over HTTPS.
4. The domain SHALL have SPF, DKIM and DMARC records verified in Resend.
5. WHEN a request reaches `/avaliacao-auditiva` THEN the server SHALL answer with a 301 to `/lp/avaliacao-auditiva`.
6. The Supabase production project SHALL have daily backups enabled.

**Independent Test**: `curl -I` no apex e em `/avaliacao-auditiva`; painel da Resend com os três registros verdes.

---

## Edge Cases

- IF the Supabase CLI is missing on the machine THEN the `pnpm db:*` scripts SHALL print the install command and exit non-zero.
- IF a migration fails on the remote project THEN the CI job SHALL fail and SHALL NOT deploy to production.

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| FND-01 | P1: Projeto que compila e checa a si mesmo (RT-01) | Tasks | Pending |
| FND-02 | P1: Variáveis de ambiente validadas (RT-01) | Tasks | Pending |
| FND-03 | P1: Banco local e testes de banco (RT-01, RT-10) | Tasks | Pending |
| FND-04 | P1: CI que bloqueia | Tasks | Pending |
| FND-05 | P1: Deploy, domínio e e-mail (RT-02, RT-10) | Tasks | Pending |

**Coverage:** 5 total, 0 mapped to tasks, 5 unmapped (tasks.md é escrito após a aprovação deste spec).

## Sources

- `docs/PRD.md`: RT-01, RT-02, RT-10 e o redirect de `/avaliacao-auditiva`.
- `docs/prompt-claude-code.md`: seção 3 (stack) e tabela de épicos (E0).

---

## Success Criteria

- [ ] Um desenvolvedor novo sobe o ambiente local em menos de 10 minutos seguindo o README.
- [ ] Nenhum merge em `main` sem os checks verdes.
