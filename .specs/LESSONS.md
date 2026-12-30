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

### L-013 - Regra de filtragem que o usuário vê roda também no código e o teste inclui linhas que devem ser descartadas.
- signal: `weak_test` · recurrence: 2 feature(s) · scope: `data, catalog` · harmful: 0
- features: e02-paginas-institucionais, e05-agendamento
- evidence: verification.md F6, C11 (data, catalog) (+1 more)
- last seen: 2026-12-14T21:35:46Z

### L-017 - Tire as imagens de comparação numa janela do tamanho exato da captura desde o round 1 e, se o conteúdo aprovado alongar a página, registre a diferença no spec antes da verificação.
- signal: `spec_deviation` · recurrence: 2 feature(s) · scope: `screens` · harmful: 0
- features: e02-paginas-institucionais, e03-vitrine-beltone
- evidence: screens.md round 2 (screens) (+1 more)
- last seen: 2026-12-14T10:46:12Z

### L-018 - O que a tela mostra num erro é provado no teste do formulário renderizado, não no estado que a ação devolve.
- signal: `weak_test` · recurrence: 3 feature(s) · scope: `forms` · harmful: 0
- features: e03-vitrine-beltone, e05-agendamento, e08-admin-agenda
- evidence: verification.md F2 (C28, C29, C33) (forms) (+2 more)
- last seen: 2026-12-22T18:23:37Z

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

### L-027 - Uma captura que desenha um estado depois de uma escolha diz na linha Walked como chegar a ele, e o critério diz se a tela abre com essa escolha feita.
- signal: `spec_deviation` · recurrence: 1 feature(s) · scope: `screens, spec` · harmful: 0
- features: e05-agendamento
- evidence: verification.md finding 1; captures/agendar.png (screens, spec)
- last seen: 2026-12-14T21:35:46Z

### L-028 - Toda decisão aprovada que muda o que uma captura desenha entra em Differences from the source na hora em que é aprovada.
- signal: `spec_deviation` · recurrence: 1 feature(s) · scope: `spec, screens` · harmful: 0
- features: e05-agendamento
- evidence: verification.md finding 2; captures/landing.png (spec, screens)
- last seen: 2026-12-14T21:35:46Z

### L-029 - Um cálculo com parcela opcional, como a folga, é testado com a parcela diferente de zero.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `db` · harmful: 0
- features: e05-agendamento
- evidence: C28, C45; supabase/tests/0018_book_appointment.test.sql (db)
- last seen: 2026-12-14T21:35:46Z

### L-030 - Um teste de atualização envia valores diferentes dos gravados e assere os novos.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `db` · harmful: 0
- features: e05-agendamento
- evidence: C36; supabase/tests/0018_book_appointment.test.sql (db)
- last seen: 2026-12-14T21:35:46Z

### L-031 - Um e2e de confirmação assere cada dado que o critério manda mostrar, não só o título.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `e2e` · harmful: 0
- features: e05-agendamento
- evidence: C42; e2e/landing.spec.ts (e2e)
- last seen: 2026-12-14T21:35:46Z

### L-032 - Uma regra de toda a tela, como o alvo de 44 px, é medida em cada passo e estado e nas duas larguras.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `e2e, a11y` · harmful: 0
- features: e05-agendamento
- evidence: C27; e2e/agendar.spec.ts (e2e, a11y)
- last seen: 2026-12-14T21:35:46Z

### L-033 - A varredura de conformidade inclui as vistas que só existem com estado, como passos de um fluxo e páginas de link.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `e2e, compliance` · harmful: 0
- features: e05-agendamento
- evidence: C63, C64, C65; e2e/pages.spec.ts (e2e, compliance)
- last seen: 2026-12-14T21:35:46Z

### L-034 - Testes e2e que gravam usam um IP por teste e não comparam duas leituras de uma agenda que outros testes mudam em paralelo.
- signal: `gate_fail` · recurrence: 1 feature(s) · scope: `e2e` · harmful: 0
- features: e05-agendamento
- evidence: proofs.md at 08ca46e: C18, C32 (e2e)
- last seen: 2026-12-14T21:35:46Z

### L-035 - Uma regra de estilo que vale para todos os e-mails é auditada em cada e-mail real, não só na moldura com conteúdo de exemplo.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `email, a11y` · harmful: 0
- features: e06-notificacoes
- evidence: C7, verification F1 (email, a11y)
- last seen: 2026-12-15T11:35:01Z

### L-036 - O escape do que o visitante digita é testado em cada saída que mostra o valor, inclusive avisos internos e a UTM que vem da URL.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `email, security` · harmful: 0
- features: e06-notificacoes
- evidence: C9, verification F2 (email, security)
- last seen: 2026-12-15T11:35:01Z

### L-037 - Num laço de teste com dois setups, cada asserção confere o setup da ação que acabou de rodar.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `unit` · harmful: 0
- features: e06-notificacoes
- evidence: C24, verification F3 (unit)
- last seen: 2026-12-15T11:35:01Z

### L-038 - O dado que um aviso precisa sai da mesma chamada que grava, e não de uma segunda leitura que pode falhar e mudar o texto do aviso.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `db, email` · harmful: 0
- features: e06-notificacoes
- evidence: NT-05 AC 4, verification F4 e F5 (db, email)
- last seen: 2026-12-15T11:35:01Z

### L-039 - Quando o proxy faz o 404 de uma rota dinâmica, não deixe passar segmentos com ponto: sirva arquivos estáticos fora do caminho da rota e teste slugs com ponto.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `proxy 404` · harmful: 0
- features: e11-blog-publico
- evidence: verification.md achado 1, BP-04 AC 2 (proxy 404)
- last seen: 2026-12-16T13:08:45Z

### L-040 - Busca do site em Postgres usa plainto_tsquery, não websearch_to_tsquery: hífen, aspas e or são operadores no websearch; teste '-palavra' no pgTAP.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `busca postgres` · harmful: 0
- features: e11-blog-publico
- evidence: verification.md achado 2, BP-03 AC 8 (busca postgres)
- last seen: 2026-12-16T13:08:45Z

### L-041 - Asserção de link confere o valor inteiro (o texto da mensagem, não só o prefixo), e um critério de status HTTP cita a prova da camada que decide o status.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `e2e asserções` · harmful: 0
- features: e11-blog-publico
- evidence: verification.md achados 4 e 5, C57 C19 C44 (e2e asserções)
- last seen: 2026-12-16T13:08:45Z

### L-042 - Quando a captura desenha a posição de um elemento fixo (fio sob o cabeçalho), o critério diz essa posição em vez de 'topo da janela'.
- signal: `spec_precision_gap` · recurrence: 1 feature(s) · scope: `ui posição` · harmful: 0
- features: e11-blog-publico
- evidence: screens.md rodada 1, BP-04 AC 9 (ui posição)
- last seen: 2026-12-16T13:08:45Z

### L-043 - Links de texto curtos (trilha, chips) levam min-w-11 além de min-h-11, e o e2e mede largura e altura.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `ui alvos` · harmful: 0
- features: e11-blog-publico
- evidence: verification.md achado 3, CLAUDE.md alvos 44 px (ui alvos)
- last seen: 2026-12-16T13:08:45Z

### L-044 - Medida em e2e de algo dentro de um Suspense espera o conteúdo final (networkidle e toPass), porque o fallback é trocado no meio da medida.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `e2e streaming` · harmful: 0
- features: e01b-logo-oficial
- evidence: verification.md F1, C4 C5 (e2e streaming)
- last seen: 2026-12-16T13:55:07Z

### L-045 - Tamanhos fixos em px na spec viram classes em px no código: classes em rem crescem com o botão A+; o e2e liga a escala maior.
- signal: `spec_precision_gap` · recurrence: 1 feature(s) · scope: `ui escala de fonte` · harmful: 0
- features: e01b-logo-oficial
- evidence: verification.md F3, AC 2 e 3 (ui escala de fonte)
- last seen: 2026-12-16T13:55:07Z

### L-046 - Analytics mounted in the root layout must exclude routes whose URL carries a personal token (e.g. /agendamento/<token>); write that exclusion into the spec when adding page-view tracking.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `src/lib/analytics` · harmful: 0
- features: e13-seo-analytics-lgpd
- evidence: verification.md F2 / C42 (src/lib/analytics)
- last seen: 2026-12-19T15:15:47Z

### L-047 - E2E stubs of third-party tag scripts must also imitate their automatic sends (pushState page views, autoConfig), or consent and double-counting regressions stay invisible.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `e2e` · harmful: 0
- features: e13-seo-analytics-lgpd
- evidence: verification.md F3 (e2e)
- last seen: 2026-12-19T15:15:47Z

### L-048 - Any fixed overlay (cookie notice, floating button) needs a test that scrolls to the page end and checks the footer's last line is not under it, at 390, 768 and 1440 px.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `src/components/site` · harmful: 0
- features: e13-seo-analytics-lgpd
- evidence: verification.md F1, F4 (src/components/site)
- last seen: 2026-12-19T15:15:47Z

### L-049 - For a health clinic, decide in the spec which conversion parameters go to ad platforms (Meta) versus analytics; appointment type or device model tied to an ad cookie can be health data.
- signal: `spec_precision_gap` · recurrence: 1 feature(s) · scope: `src/lib/analytics` · harmful: 0
- features: e13-seo-analytics-lgpd
- evidence: spec CV-01 AC 3, 4, 8 (src/lib/analytics)
- last seen: 2026-12-19T15:15:47Z

### L-050 - Um bloqueio que 'dura N minutos' precisa de teste que avance o tempo (envelhecer as linhas no banco) depois que os erros saem da janela; tentativas no mesmo segundo não pegam a janela de fatias fixas do hit_rate_limit. Para durações exatas, grave o instante (rate_limit_mark).
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `project` · harmful: 0
- features: e07-admin-acesso
- evidence: verification F1 (project)
- last seen: 2026-12-19T16:50:52Z

### L-051 - Validade de link (1 hora) se prova envelhecendo o envio no banco (recovery_sent_at por psql) e conferindo recusa depois e aceite antes do limite; a frase do e-mail não prova a regra.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `project` · harmful: 0
- features: e07-admin-acesso
- evidence: verification F2 (project)
- last seen: 2026-12-19T16:50:52Z

### L-052 - Com cacheComponents, um cliente do supabase-js criado antes de connection() registra 'unstable value Date.now()' no servidor sem quebrar a página; toda função que cria o cliente por requisição chama connection() antes, e um e2e sobe o próprio next start e lê o log.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `project` · harmful: 0
- features: e07-admin-acesso
- evidence: verification F4 (project)
- last seen: 2026-12-19T16:50:52Z

### L-053 - Um edge case que nomeia vários fluxos (login, recuperação e Sair sem JavaScript) precisa de um teste por fluxo; confira a lista da frase contra os testes antes de fechar a verificação.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `project` · harmful: 0
- features: e07-admin-acesso
- evidence: verification F3 (project)
- last seen: 2026-12-19T16:50:52Z

### L-054 - Paginação é testada com o total exatamente no múltiplo do tamanho da página e a página seguinte aberta.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `data` · harmful: 0
- features: e08-admin-agenda
- evidence: leitura.ts:102, C5 (data)
- last seen: 2026-12-22T18:23:37Z

### L-055 - Lista desenhada a partir de texto usa chave pela posição quando duas linhas podem ter o mesmo texto, e o teste redesenha o componente com dados novos.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `components` · harmful: 0
- features: e08-admin-agenda
- evidence: cartao-disponibilidade.tsx:19, C21 (components)
- last seen: 2026-12-22T18:23:37Z

### L-056 - Todo controle que o spec exige e a captura não desenha entra em Differences from the source com aprovação antes da verificação.
- signal: `spec_deviation` · recurrence: 1 feature(s) · scope: `screens` · harmful: 0
- features: e08-admin-agenda
- evidence: screens.md round 1, AD-047 (screens)
- last seen: 2026-12-22T18:23:37Z

### L-057 - Um limite do servidor que age antes do nosso código é testado sem JavaScript com um envio acima dele.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `admin` · harmful: 0
- features: e09-admin-vitrine-leads
- evidence: next.config.ts:28, C51 (admin)
- last seen: 2026-12-22T23:03:50Z

### L-058 - Aviso de sucesso que vem da URL é testado com um envio recusado logo depois.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `admin` · harmful: 0
- features: e09-admin-vitrine-leads
- evidence: vitrine/[id]/page.tsx:81, C15 e C26 (admin)
- last seen: 2026-12-22T23:03:50Z

### L-059 - Todo update pelo painel confere se alguma linha mudou antes de dizer que salvou.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `data` · harmful: 0
- features: e09-admin-vitrine-leads
- evidence: acoes.ts:182, C33 (data)
- last seen: 2026-12-22T23:03:50Z

### L-060 - Função que grava em mais de uma tabela tem o registro de auditoria testado em cada uma delas.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `data` · harmful: 0
- features: e09-admin-vitrine-leads
- evidence: 0032_save_model.sql:65, C18 (data)
- last seen: 2026-12-22T23:03:50Z

### L-061 - A regra de permissão é testada em cada Server Action, e não só em uma.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `admin` · harmful: 0
- features: e09-admin-vitrine-leads
- evidence: acoes.test.ts:24, C17 (admin)
- last seen: 2026-12-22T23:03:50Z

### L-062 - Quando o teste troca um limite de tempo por um menor, outra asserção prende o valor real.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `scripts` · harmful: 0
- features: e14-lancamento
- evidence: percurso.test.mjs:57, C13 (scripts)
- last seen: 2026-12-23T13:09:10Z

### L-063 - Uma regra sobre caracteres invisíveis é testada também com os casos combinados na mesma frase.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `compliance` · harmful: 0
- features: e14-lancamento
- evidence: forbidden-terms.test.ts, C17 (compliance)
- last seen: 2026-12-23T13:09:10Z

### L-064 - Cada parte de um critério composto tem a sua prova citada no check, mesmo quando o teste já existe em outro épico.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `checks` · harmful: 0
- features: e14-lancamento
- evidence: tasks.md C6 C8 C31 (checks)
- last seen: 2026-12-23T13:09:11Z

### L-065 - Um documento que descreve uma regra aprovada é conferido contra a decisão no STATE antes do commit.
- signal: `spec_deviation` · recurrence: 1 feature(s) · scope: `docs` · harmful: 0
- features: e14-lancamento
- evidence: checklist-lancamento.md:15, AD-050 (5) (docs)
- last seen: 2026-12-23T13:09:11Z

### L-066 - Prove uma corrida no banco segurando a trava por outra conexão e conferindo quem espera, não repetindo o lote até a falha aparecer.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `e2e` · harmful: 0
- features: e05b-reserva-concorrente
- evidence: verification.md F1 (C1, C3) (e2e)
- last seen: 2026-12-20T11:09:14Z

### L-067 - Quando o critério fixa uma ordem (trava antes de gravar), o teste confere a ordem, não só que a trava existe depois da chamada.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `data` · harmful: 0
- features: e05b-reserva-concorrente
- evidence: verification.md F2 (C2) (data)
- last seen: 2026-12-20T11:09:14Z

### L-068 - Um critério que nomeia dois valores tem uma prova para cada valor.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `unit` · harmful: 0
- features: e05b-reserva-concorrente
- evidence: verification.md F3 (C5) (unit)
- last seen: 2026-12-20T11:09:14Z

### L-069 - O teste de uma migration que insere dados apaga as linhas e reaplica só a migration antes de comparar, para o seed não esconder o que falta.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `data` · harmful: 0
- features: e05c-tipos-de-atendimento
- evidence: C1, supabase/tests/0034_tipos_de_atendimento.test.sql (data)
- last seen: 2026-12-28T13:04:57Z

### L-070 - Para provar que uma imagem não tem moldura e se funde ao fundo, medir os pixels da tela nas bordas contra a cor da seção e olhar borda, canto, contorno, sombra e recorte de cada caixa até a coluna; checar só a string da máscara passa com um degradê que não apaga nada.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `e2e` · harmful: 0
- features: e02c-foto-fundadora
- evidence: C6 (e2e)
- last seen: 2026-12-28T12:39:02Z

### L-071 - Caixa com aspect-ratio e imagem com width e height declarados: a imagem precisa de absolute inset-0, senão a altura da imagem estica a caixa e a proporção pedida não vale.
- signal: `spec_precision_gap` · recurrence: 1 feature(s) · scope: `components` · harmful: 0
- features: e02c-foto-fundadora
- evidence: spec Recorte (components)
- last seen: 2026-12-28T12:39:03Z

### L-072 - Quando a coluna é not null e aceita texto vazio, trate vazio e só espaços como ausente e prove os dois casos.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `settings` · harmful: 0
- features: e14b-dominio-oficial
- evidence: C4 src/lib/notifications/settings.ts (settings)
- last seen: 2026-12-30T01:35:18Z

### L-073 - Uma varredura que proíbe um texto ignora maiúsculas e minúsculas.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `tooling` · harmful: 0
- features: e14b-dominio-oficial
- evidence: C7 tests/tooling/dominio-oficial.test.ts (tooling)
- last seen: 2026-12-30T01:35:18Z

### L-074 - Corte de largura escrito fora do Tailwind (source, matchMedia) usa rem como as classes md: e lg:, e o teste cobre a letra do navegador aumentada.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `css, responsive` · harmful: 0
- features: e02d-foto-hero-celular
- evidence: verification.md F1, C3 (css, responsive)
- last seen: 2026-12-30T01:46:14Z

### L-075 - Prioridade de carregamento e recorte decididos no spec têm asserção própria no teste.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `e2e` · harmful: 0
- features: e02d-foto-hero-celular
- evidence: verification.md F3, C2 (e2e)
- last seen: 2026-12-30T01:46:14Z

## Quarantined (failed when applied - ignore)

A confirmed lesson that recurred alongside failure. Kept for the maintainer to review.

_none_
