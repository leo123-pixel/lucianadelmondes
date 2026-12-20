# E0b Build do CI com variáveis de teste Specification

**Approved**: 2026-12-20 - user: "Aprovar spec e tarefa" (resposta a "Aprova a spec e a tarefa do build do CI?")

## Problem Statement

O job `build` do CI (`.github/workflows/ci.yml`) roda `pnpm build` sem `.env.local`. Ao montar `/api/cron/lembretes`, `getServerEnv()` valida as variáveis e o build para com "Variáveis de ambiente inválidas: NEXT_PUBLIC_SITE_URL (ausente), …". Isso acontece em todo PR e em toda branch que parte do `main` atual, então o CI nunca fica verde. Na Vercel o build tem as variáveis e a rota sai dinâmica; o problema é só do CI.

## Goals

- [x] O job `build` passa em todo PR cujo código compila, sem segredo real nenhum no CI.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Mudar `src/env.ts` ou a rota do cron | O código está certo; em produção as variáveis existem no build |
| Segredos reais no GitHub Actions | Os valores do build do CI são de teste, como no job `e2e` |
| Os outros jobs do CI | Já passam |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Como dar as variáveis ao build | O job `build` escreve um `.env.local` com valores de teste (endereços locais, chaves fictícias e segredos gerados com `openssl rand -hex 32`) antes do `pnpm build` | Mesmo padrão do job `e2e`; nenhuma mudança no código do site | y - pergunta 1, recomendação aceita |
| Alternativa descartada | Ler o cabeçalho antes de `getServerEnv()` na rota, para o prerender parar antes de validar | Mexeria no código do site para acomodar o CI e deixaria outras rotas sujeitas ao mesmo problema no futuro | y - pergunta 1, recomendação aceita |

**Open questions:** none - a pergunta 1 foi respondida com a recomendação.

---

## User Stories

### P1: CI verde no build ⭐ MVP

**User Story**: Como quem abre um PR, quero que o job `build` reflita só se o código compila, para o CI verde querer dizer algo.

**Why P1**: Hoje o `build` falha em todo PR.

**Acceptance Criteria**:

1. WHEN o job `build` roda THEN ele SHALL criar `.env.local` com `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `BOOKING_TOKEN_SECRET`, `EMAIL_FROM` e `CRON_SECRET` com valores de teste antes de `pnpm build`.  <!-- CI-01 -->
2. The system SHALL não usar segredo do repositório (`secrets.*`) no job `build`.  <!-- CI-01 -->
3. WHEN o job `build` roda neste PR THEN ele SHALL terminar com sucesso.  <!-- CI-01 -->

**Independent Test**: O check `build` do PR fica verde.

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| CI-01 | P1: CI verde no build | T1 | Verified |

**Coverage:** 1 total, 1 mapped to tasks, 0 unmapped.

---

## Sources

- Log do job `build` do PR leo123-pixel/lucianadelmondes#1 (execuções 50617572054 e 50617855146) e das execuções 50616652756, 50566531328 e 50563640593 da branch `claude/blissful-cerf-a0r7vx`
- `.github/workflows/ci.yml` (job `e2e`, que já escreve `.env.local`), `src/env.ts`, `src/app/api/cron/lembretes/route.ts`
