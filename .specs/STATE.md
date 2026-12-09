# STATE

## Decisions

### AD-001
- **Decision**: O site roda em Next.js (App Router, TypeScript estrito) com Supabase (Postgres, Auth, Storage) na Vercel, e-mail transacional pela Resend.
- **Reason**: Definido no PRD (RT-01) e no prompt da Onbind.
- **Trade-off**: Dependência de três fornecedores gerenciados em troca de não operar servidor.
- **Scope**: Todas as features.
- **Date**: 2026-12-09
- **Status**: active

### AD-002
- **Decision**: O catálogo Beltone não tem coluna de preço nem de condição comercial, e nenhuma Server Action aceita esses campos.
- **Reason**: CFFa, Código de Ética art. 37, I, e PRD VT-04. Sem o campo, o erro não tem onde acontecer.
- **Trade-off**: Se a regra mudar, exige migration.
- **Scope**: e04-modelo-de-dados, e03-vitrine-publica, e09-admin-vitrine-leads.
- **Date**: 2026-12-09
- **Status**: active

### AD-003
- **Decision**: Existe uma única lista de termos proibidos, em `src/lib/compliance/forbidden-terms.ts`, com uma lista de exceções. A varredura do HTML na CI e a validação ao salvar no admin usam a mesma função.
- **Reason**: Prompt, seção 6 (VT-04, BL-05). Duas listas divergiriam.
- **Trade-off**: Termos legítimos em contexto de saúde ("promoção da saúde auditiva") precisam entrar nas exceções, revisadas pela Onbind.
- **Scope**: e01-design-system, e09, e10, e14.
- **Date**: 2026-12-09
- **Status**: active

### AD-004
- **Decision**: Instantes ficam em `timestamptz` (UTC). Toda regra de agenda (dia da semana, horário de atendimento, antecedência, prazo de reagendamento) é calculada no fuso `America/Campo_Grande`.
- **Reason**: Prompt, seção 3. O servidor da Vercel roda em UTC.
- **Trade-off**: Todo teste de agenda precisa fixar o fuso.
- **Scope**: e04, e05, e06, e08.
- **Date**: 2026-12-09
- **Status**: active

### AD-005
- **Decision**: Agendamento duplo é impedido no banco por uma constraint de exclusão (`btree_gist`, `tstzrange`) em `appointments`, além da checagem na aplicação.
- **Reason**: Prompt, E5. Duas pessoas podem escolher o mesmo horário ao mesmo tempo; só o banco garante.
- **Trade-off**: A aplicação precisa traduzir o erro de violação em "este horário acabou de ser reservado".
- **Scope**: e04, e05, e08.
- **Date**: 2026-12-09
- **Status**: active

### AD-006
- **Decision**: Os dados da clínica vivem na linha única de `settings`, com `content/site.ts` como fallback. O número do CRFa e o título "Especialista em Audiologia" são flags desligadas por padrão.
- **Reason**: Decisão da cliente de 2026-12-09 (CRFa fora do site) e CFFa art. 7, I.
- **Trade-off**: Rodapé e schema dependem de leitura do banco; o fallback cobre falha.
- **Scope**: e01 (Footer), e02, e13.
- **Date**: 2026-12-09
- **Status**: active

### AD-007
- **Decision**: Páginas institucionais ficam no código; blog, agenda, catálogo, leads e depoimentos ficam no banco. Páginas públicas são estáticas e revalidadas por tag quando o admin publica.
- **Reason**: PRD RT-09 e meta de Lighthouse ≥ 90.
- **Trade-off**: Mudar texto institucional exige deploy.
- **Scope**: Todas as páginas públicas.
- **Date**: 2026-12-09
- **Status**: active

### AD-008
- **Decision**: O rate limit (login, agendamento, lead) usa uma tabela `rate_limits` no próprio Postgres, com janela fixa.
- **Reason**: Volume baixo de uma clínica. Evita um quarto fornecedor (Redis).
- **Trade-off**: Uma ida ao banco por requisição limitada.
- **Scope**: e04, e05, e03, e07.
- **Date**: 2026-12-09
- **Status**: active

## Handoff

- **Feature**: planejamento geral; `.specs/features/e00-fundacao` e `e01-design-system`
- **Phase / Task**: Specify. Specs aguardam respostas e aprovação.
- **Completed**: none
- **In-progress** (file:line): none
- **Next step**: Registrar as respostas de `docs/plan/QUESTIONS-AND-RISKS.md` nos specs, obter aprovação de E0, escrever `tasks.md` de E0.
- **Blockers**: arquivos de marca, Beltone e briefing ausentes; repositório remoto no GitHub não criado.
- **Uncommitted files**: none
- **Branch**: main
