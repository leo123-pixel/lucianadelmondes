# LESSONS - auto-maintained by scripts/lessons.py

> Machine-owned. Do NOT hand-edit. Changes are overwritten on the next `lessons.py` write.
> Canonical state lives in `.specs/lessons.json`. Edit lessons only via the script.
> promote_threshold=2 distinct features · window_days=45 · quarantine_threshold=2

## Confirmed (load these at Plan/Checks)

Corroborated across multiple features. Safe to apply as guidance.

### L-012 - Um critério sobre uma página é provado na página real, não só no componente com dados de teste.
- signal: `weak_test` · recurrence: 2 feature(s) · scope: `e2e` · harmful: 0
- features: e02-paginas-institucionais, e03-vitrine-beltone
- evidence: verification.md F5, C26 (e2e) (+1 more)
- last seen: 2026-12-14T10:46:12Z

### L-017 - Tire as imagens de comparação numa janela do tamanho exato da captura desde o round 1 e, se o conteúdo aprovado alongar a página, registre a diferença no spec antes da verificação.
- signal: `spec_deviation` · recurrence: 2 feature(s) · scope: `screens` · harmful: 0
- features: e02-paginas-institucionais, e03-vitrine-beltone
- evidence: screens.md round 2 (screens) (+1 more)
- last seen: 2026-12-14T10:46:12Z

## Candidates (under observation - do NOT load as guidance yet)

Seen once or not yet corroborated. Tracked, not trusted.

### L-001 - Identify focused elements by reference, not by their text, and assert the loop reached every tabbable element
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `e2e` · harmful: 0
- features: e01-design-system
- evidence: verification.md C12 (e2e)
- last seen: 2026-12-10T04:45:33Z

### L-002 - Assert a variant's rendered look (classes or computed style), not the data attribute its own prop writes
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `components` · harmful: 0
- features: e01-design-system
- evidence: verification.md C10 (components)
- last seen: 2026-12-10T04:45:33Z

### L-003 - Build text position maps per UTF-16 code unit and normalize with NFKD before matching
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `compliance` · harmful: 0
- features: e01-design-system
- evidence: verification.md C36 (compliance)
- last seen: 2026-12-10T04:45:33Z

### L-004 - Repeat layout overflow checks with the enlarged font scale, not only at 100 percent
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `e2e` · harmful: 0
- features: e01-design-system
- evidence: verification.md C42 (e2e)
- last seen: 2026-12-10T04:45:33Z

### L-005 - Bar a forbidden style with a static scan of the source, not only a scan of the pages that happen to render it
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `design` · harmful: 0
- features: e01-design-system
- evidence: verification.md C5 (design)
- last seen: 2026-12-10T04:45:33Z

### L-006 - Write mobile criteria from the mobile capture separately; a desktop element is not assumed on mobile
- signal: `spec_deviation` · recurrence: 1 feature(s) · scope: `screens` · harmful: 0
- features: e01-design-system
- evidence: screens.md home-mobile (screens)
- last seen: 2026-12-10T04:45:33Z

### L-007 - Reference CSS custom properties by the exact token name and assert the computed value in a rendered test
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `design` · harmful: 0
- features: e01-design-system
- evidence: verification.md Audiograma (design)
- last seen: 2026-12-10T04:45:33Z

### L-008 - Quando o spec aprova uma diferença que acrescenta um elemento a uma tela, crie um critério e um teste para esse elemento na mesma tarefa.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `spec, layouts` · harmful: 0
- features: e02-paginas-institucionais
- evidence: verification.md F1 (spec, layouts)
- last seen: 2026-12-12T17:10:17Z

### L-009 - Uma varredura de conformidade não pode ter exceção que o spec não aprovou; se o design pede outro comportamento, separe os elementos em vez de abrir a regra.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `e2e, compliance` · harmful: 0
- features: e02-paginas-institucionais
- evidence: verification.md F2, C59 (e2e, compliance)
- last seen: 2026-12-12T17:10:17Z

### L-010 - Varreduras de voz ou de termos devem vir de um módulo único com uma frase de teste por forma que precisa falhar, incluindo verbos e maiúsculas.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `compliance` · harmful: 0
- features: e02-paginas-institucionais
- evidence: verification.md F3, C21 C64 (compliance)
- last seen: 2026-12-12T17:10:17Z

### L-011 - Toda exclusão aplicada por um teste, como a voz do visitante, precisa estar escrita no spec antes do teste.
- signal: `spec_precision_gap` · recurrence: 1 feature(s) · scope: `spec, e2e` · harmful: 0
- features: e02-paginas-institucionais
- evidence: verification.md F4, PG-14 AC4 (spec, e2e)
- last seen: 2026-12-12T17:10:17Z

### L-013 - Regra de filtragem que o usuário vê roda também no código e o teste inclui linhas que devem ser descartadas.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `data, catalog` · harmful: 0
- features: e02-paginas-institucionais
- evidence: verification.md F6, C11 (data, catalog)
- last seen: 2026-12-12T17:10:17Z

### L-014 - Todo dado de contato exibido lê settings por um único componente; um teste de fonte impede valores fixos.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `settings, components` · harmful: 0
- features: e02-paginas-institucionais
- evidence: verification.md F7 (settings, components)
- last seen: 2026-12-12T17:10:17Z

### L-015 - Marcadores de dado pendente saem de um helper compartilhado que mostra o dado real quando ele existe.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `settings, content` · harmful: 0
- features: e02-paginas-institucionais
- evidence: verification.md F8 (settings, content)
- last seen: 2026-12-12T17:10:17Z

### L-016 - Quando uma decisão de conteúdo (mesmo conteúdo em todas as larguras) contradiz uma captura aprovada antes, pergunte ao usuário qual vale antes de implementar.
- signal: `spec_deviation` · recurrence: 1 feature(s) · scope: `spec, footer` · harmful: 0
- features: e02-paginas-institucionais
- evidence: verification.md F9, AD-025 (spec, footer)
- last seen: 2026-12-12T17:10:17Z

### L-018 - O que a tela mostra num erro é provado no teste do formulário renderizado, não no estado que a ação devolve.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `forms` · harmful: 0
- features: e03-vitrine-beltone
- evidence: verification.md F2 (C28, C29, C33) (forms)
- last seen: 2026-12-14T10:46:12Z

### L-019 - Limite por janela de tempo conta qualquer intervalo da duração pedida, e o teste inclui toques na virada da janela.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `rate-limit, db` · harmful: 0
- features: e03-vitrine-beltone
- evidence: verification.md F3 (C31) (rate-limit, db)
- last seen: 2026-12-14T10:46:12Z

### L-020 - Checagem de duplicidade e insert rodam na mesma transação com trava no banco, e o teste dispara envios em paralelo.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `db, leads` · harmful: 0
- features: e03-vitrine-beltone
- evidence: verification.md F4 (AP-04 AC 8) (db, leads)
- last seen: 2026-12-14T10:46:12Z

### L-021 - Cada termo proibido é detectado em todas as suas formas escritas, com uma frase de teste por forma.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `compliance` · harmful: 0
- features: e03-vitrine-beltone
- evidence: verification.md F5 (C43) (compliance)
- last seen: 2026-12-14T10:46:12Z

### L-022 - O estado de erro de uma página mantém os elementos fixos que a página promete, com teste nesse estado.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `pages` · harmful: 0
- features: e03-vitrine-beltone
- evidence: verification.md F6 (RF-01, Q32) (pages)
- last seen: 2026-12-14T10:46:12Z

### L-023 - Um teste e2e de que a página abre confere o status da resposta, porque a página de não encontrado usa o mesmo layout.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `e2e` · harmful: 0
- features: e04-modelo-de-dados
- evidence: e2e/pages.spec.ts:69 (C46) (e2e)
- last seen: 2026-12-14T13:12:32Z

### L-024 - Uma view que expõe parte de uma tabela é testada pela lista exata de colunas e pelos valores, não só pela ausência de algumas colunas privadas.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `db` · harmful: 0
- features: e04-modelo-de-dados
- evidence: supabase/tests/0007_settings.test.sql (C9) (db)
- last seen: 2026-12-14T13:12:32Z

### L-025 - Uma regra de trigger é testada em cada ramo (insert, update e delete), não só no update.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `db` · harmful: 0
- features: e04-modelo-de-dados
- evidence: supabase/tests/0014_audit_log.test.sql (C14) (db)
- last seen: 2026-12-14T13:12:32Z

### L-026 - Um check de texto obrigatório recusa qualquer valor feito só de espaço em branco, inclusive tab, quebra de linha e espaço não separável.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `db` · harmful: 0
- features: e04-modelo-de-dados
- evidence: supabase/migrations/0009_blog.sql media_alt_check (C23) (db)
- last seen: 2026-12-14T13:12:32Z

## Quarantined (failed when applied - ignore)

A confirmed lesson that recurred alongside failure. Kept for the maintainer to review.

_none_
