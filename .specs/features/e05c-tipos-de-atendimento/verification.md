# E5c Tipos de atendimento em produção verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at 21fbcad
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `supabase/tests/0034_tipos_de_atendimento.test.sql` `migration creates the six approved appointment types` | no - fixa todos os valores do AC 1, mas lê a tabela depois do seed: não distingue o que veio da migration do que veio do seed |
| C2 | `supabase/tests/0034_tipos_de_atendimento.test.sql` `migration keeps an existing type and adds only the missing one` | yes |
| C3 | `supabase/tests/0034_tipos_de_atendimento.test.sql` `migration creates no availability rule` | yes |
| C4 | `e2e/agendar.spec.ts` `agendar offers exactly the four approved types in order` | yes |
| C5 | `src/components/booking/horario-step.test.tsx` `says there is no free time with the whatsapp link` | yes |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| Um tipo pode faltar na migration, e portanto em produção, com todos os testes de banco verdes, se o seed o criar (falha de teste; o código em HEAD está certo) | `supabase/tests/0034_tipos_de_atendimento.test.sql:9`. Com "adaptacao" tirado da 0034 e inserido em `supabase/seed.sql`, `pnpm db:reset && pnpm db:test` terminou em `Result: PASS`, com C1, C2 e C3 `ok`. C2 só reaplica a migration sem "tampao", então os outros 5 tipos nunca são criados sob teste a partir de um banco sem tipos, que é a condição do AC 1 | em C1, apagar agendamentos e todos os tipos, reaplicar o SQL guardado da 0034 e só então comparar as 6 linhas | 57bc7d7 - C1 por `ok 1`: apaga os tipos e reaplica só a migration; com a mesma mutação, `not ok 1` |
