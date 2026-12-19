# E7 Admin: acesso Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier, the screens sub-agent, the gate).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Spec**: `.specs/features/e07-admin-acesso/spec.md`
**Design**: `.specs/features/e07-admin-acesso/design.md`
**Status**: Approved
**Approved**: 2026-12-19 - user: "Aprovar e 2 sub-agentes" (resposta a "Aprova o design e as tarefas, e prefere 2 sub-agentes ou execução aqui?")
**Build**: `pnpm build; pnpm typecheck; pnpm lint`
**Run unit**: `pnpm exec vitest run src/lib/admin src/components/admin src/lib/seo src/lib/analytics src/components/site scripts --reporter=verbose`
**Run db**: `pnpm db:test`
**Run e2e**: `pnpm exec playwright test e2e/admin-acesso.spec.ts e2e/admin-senha.spec.ts e2e/admin-moldura.spec.ts --reporter=list`

Nada de deploy nem banco remoto. Os e-mails do Auth vão para o Mailpit local. O `pnpm admin:criar` só roda contra o Supabase local nesta feature.

---

## Test Coverage Matrix

> Generated from project guidelines and spec - confirm before Execute. Guidelines found: `CLAUDE.md`, `tasks.md` do E5, do E11 e do E13.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Migration de leitura da contagem | pgTAP | Lê sem contar; só o service role | `supabase/tests/*.sql` | `pnpm db:test` |
| Cookie de sessão e decisão do proxy | unit (relógio falso) | 2 h, 12 h, assinatura, caminhos | `src/lib/admin/*.test.ts` | `pnpm test` |
| Ações de acesso | unit (Supabase simulado) | Mensagens, bloqueio, `voltar`, perfil | `src/lib/admin/acesso.test.ts` | `pnpm test` |
| Menu e moldura | unit (Testing Library) | Itens, item atual, menu do celular | `src/components/admin/*.test.tsx` | `pnpm test` |
| Fluxos reais com Auth e Mailpit | e2e com axe | Login, bloqueio, recuperação, convite, cabeçalhos, prazos | `e2e/admin-*.spec.ts` | `pnpm test:e2e` |

## Gate Check Commands

| Gate Level | When to Use | Command |
| --- | --- | --- |
| Quick | Tarefas só com testes unitários | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test` |
| Full | Tarefa com banco ou e2e | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e` |

---

## Execution Plan

### Phase 1: Base (Auth, cookie, proxy)

```
T1 → T2 → T3
```

### Phase 2: Telas e conta

```
T3 → T4 → T5
T1 → T6
```

### Phase 3: Moldura

```
T3 → T7
```

### Phase 4: Navegador

```
T4 → T8
T7 → T8
T5 → T9
T6 → T9
T7 → T10
```

---

## Task Breakdown

### T1: Auth local e leitura da contagem de tentativas

**What**: `supabase/config.jsonc` com `enable_signup: false`, `otp_expiry` 3600, `site_url` e `additional_redirect_urls` para as portas 3000 e 3100, e os modelos de e-mail de recuperação e de convite em português (`supabase/templates/recuperar-senha.html`, `convite.html`, com os assuntos "Crie uma nova senha" e "Seu acesso ao painel da Plenitude"); migration `rate_limit_count(p_key, p_window_seconds)` que só lê a contagem, executável só pelo service role; `regrasDeRobots` ganha `Disallow: /admin/`.
**Where**: `supabase/config.jsonc`, `supabase/templates/`, `supabase/migrations/0026_rate_limit_leitura.sql`, `supabase/tests/0026_rate_limit_leitura.test.sql`, `src/lib/seo/indexacao.ts`
**Depends on**: None
**Reuses**: `hit_rate_limit` (0005)
**Requirement**: AU-01, AU-03, AU-04

**Done when**:

- [x] Cobre C3 (db) e C22 (unit)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: db, unit
**Gate**: Full
**Commit**: `feat(e07): auth local em português e leitura das tentativas [E7/T1]`

---

### T2: Cookie de sessão do admin

**What**: `criarSessao(agora)` e `lerSessao(valor, agora)`: `{ inicio, ultimo }` assinado com HMAC-SHA256 (chave derivada de `BOOKING_TOKEN_SECRET` com o rótulo `admin-sessao`); vencido com 2 horas sem atividade ou 12 horas desde o início; assinatura errada ou valor ilegível = inválido; renovar troca só `ultimo`.
**Where**: `src/lib/admin/sessao.ts`
**Depends on**: T1
**Reuses**: `src/lib/booking/link.ts` (HMAC)
**Requirement**: AU-05

**Done when**:

- [x] Cobre C23, C24 e C25 (unit) em `src/lib/admin/sessao.test.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e07): cookie assinado da sessão do admin [E7/T2]`

---

### T3: Proteção do `/admin` no proxy e guarda das ações

**What**: `decidirAdmin` (pura) e o ramo `/admin` do `proxy.ts`: sem usuário → `/admin/login?voltar=<caminho>` (fora das três telas de acesso); prazo vencido ou cookie inválido → sair e `/admin/login?voltar=<caminho>&motivo=expirou`; com usuário em `/admin` ou `/admin/login` → `/admin/agenda`; toda resposta com `X-Robots-Tag: noindex, nofollow`; renova `ultimo`. `exigirEquipe()` confere sessão, prazo e `profiles` e encerra a sessão sem perfil. `ehRotaPessoal` passa a valer para `/admin`, e `AvisoCookies` não aparece em `/admin`.
**Where**: `src/lib/admin/proxy.ts`, `src/lib/admin/equipe.ts`, `src/proxy.ts`, `src/lib/analytics/ferramentas.ts`, `src/components/site/aviso-cookies.tsx`
**Depends on**: T2
**Reuses**: `src/lib/supabase/server.ts`, `@supabase/ssr`
**Requirement**: AU-04, AU-05

**Done when**:

- [x] Cobre C17, C18, C19, C20, C21, C26 e C34 (unit) em `src/lib/admin/proxy.test.ts`, `src/lib/admin/equipe.test.ts`, `src/lib/analytics/ferramentas.test.ts` e `src/components/site/aviso-cookies.test.tsx`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e07): proteção do admin no proxy e guarda das ações [E7/T3]`

---

### T4: Entrar e sair

**What**: `/admin/login` (grafite, logo oficial, "Entrar no painel", e-mail, senha, "Entrar", "Esqueci minha senha", mensagens de `motivo`: "Sua sessão expirou. Entre de novo.", "Você saiu do painel.", "Esta conta não tem acesso ao painel.") e as ações `entrar` e `sair`: antes de tentar, lê a contagem de `login:<e-mail>` (5 erros em 15 min → "Muitas tentativas. Tente de novo em 15 minutos."); senha errada conta um erro e mostra "E-mail ou senha incorretos." com o e-mail mantido; Auth fora → mensagem de indisponível sem contar; sem perfil → sai; acerto cria o cookie e vai a `voltar` (só se começa com `/admin/`) ou a `/admin/agenda`. Formulários comuns, sem depender de JavaScript.
**Where**: `src/app/admin/(acesso)/layout.tsx`, `src/app/admin/(acesso)/login/page.tsx`, `src/lib/admin/acesso.ts`, `src/components/admin/form-login.tsx`, `src/lib/admin/acoes.ts` (as Server Actions: um arquivo `"use server"` só exporta funções assíncronas, então as mensagens e a regra ficam em `acesso.ts`), `src/components/ui/field.tsx` (`type="password"`)
**Depends on**: T3
**Reuses**: `Logo`, `TextField`, `Button`, `checkRateLimit`
**Requirement**: AU-01

**Done when**:

- [x] Cobre C1, C2, C3, C4, C5, C6 e C33 (unit) em `src/lib/admin/acesso.test.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e07): entrar e sair do painel [E7/T4]`

---

### T5: Recuperar e redefinir a senha

**What**: `/admin/recuperar-senha` (e-mail e "Enviar link"; resposta sempre "Se o e-mail estiver cadastrado, enviamos um link para criar uma nova senha."; mais de 3 pedidos em 15 min do mesmo e-mail não mandam outro) e `/admin/redefinir-senha` (troca o código do link pela sessão; "Nova senha" e "Repita a nova senha", pelo menos 10 caracteres e iguais; troca, encerra as outras sessões, cria o cookie e vai a `/admin/agenda`; link vencido ou usado → "Este link não vale mais. Peça um novo.").
**Where**: `src/app/admin/(acesso)/recuperar-senha/page.tsx`, `src/app/admin/(acesso)/redefinir-senha/page.tsx`, `src/lib/admin/acesso.ts`, `src/lib/admin/acoes.ts`, `src/components/admin/form-senha.tsx`
**Depends on**: T4
**Reuses**: `checkRateLimit`
**Requirement**: AU-02

**Done when**:

- [x] Cobre C7, C9, C10, C11 e C12 (unit) em `src/lib/admin/acesso.test.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e07): recuperar e redefinir a senha [E7/T5]`

---

### T6: Comando `admin:criar`

**What**: `pnpm admin:criar --nome "<nome>" --email "<e-mail>"`: com `NEXT_PUBLIC_SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` do ambiente, convida o e-mail (`inviteUserByEmail`, `redirect_to` = `<NEXT_PUBLIC_SITE_URL>/admin/redefinir-senha`) e cria `profiles` com papel `admin`; e-mail que já tem conta → "Já existe uma conta com este e-mail." sem criar; sem nome, sem e-mail ou e-mail inválido → erro, nada criado; nunca imprime a chave. `docs` de operação com o comando.
**Where**: `scripts/admin-criar.mjs`, `scripts/admin-criar.test.mjs`, `package.json`, `docs/plan/PLAN.md`, `vitest.config.mts` (o `include` passa a pegar `scripts/**/*.test.mjs`)
**Depends on**: T1
**Reuses**: `src/lib/supabase/service.ts` (padrão do cliente)
**Requirement**: AU-03

**Done when**:

- [x] Cobre C14 e C15 (unit) em `scripts/admin-criar.test.mjs`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e07): comando admin:criar [E7/T6]`

---

### T7: Moldura do painel e menu lateral

**What**: `src/app/admin/(painel)/layout.tsx` com `exigirEquipe()`, o menu lateral da captura (grafite, logo oficial com "PAINEL" em Cinzel caixa alta, itens com ícone "Agenda", "Vitrine" e "Leads", item atual em ouro com fundo marcado e `aria-current="page"`, inicial e nome da pessoa e "Sair" embaixo), "Pular para o conteúdo", e abaixo de 1024 px o botão "Menu" que abre o menu por cima (fecha com "Fechar", Esc e ao escolher; foco volta ao botão); `/admin` → `/admin/agenda`; páginas `/admin/agenda`, `/admin/vitrine` e `/admin/leads` só com o `<h1>`; `metadata` com `noindex`.
**Where**: `src/app/admin/(painel)/layout.tsx`, `src/app/admin/(painel)/page.tsx`, `src/app/admin/(painel)/agenda/page.tsx`, `src/app/admin/(painel)/vitrine/page.tsx`, `src/app/admin/(painel)/leads/page.tsx`, `src/components/admin/menu-admin.tsx`
**Depends on**: T3
**Reuses**: `Logo`, tokens do E1
**Requirement**: AU-06, AU-04

**Done when**:

- [x] Cobre C28, C29, C30 e C32 (unit) em `src/components/admin/menu-admin.test.tsx`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e07): moldura do painel e menu lateral [E7/T7]`

---

### T8: Login, bloqueio e proteção no navegador

**What**: e2e com uma conta de equipe criada pelo service role no próprio teste (e apagada no fim): entrar e cair em `voltar`; senha errada com a mensagem única; seis erros e a sétima tentativa recusada mesmo com a senha certa; `voltar` externo ignorado; "Sair"; conta sem perfil; sem sessão, `/admin/agenda` vai ao login com `voltar`; cabeçalho `X-Robots-Tag` e marca `robots`; nenhum pedido ao Google ou ao Meta e nenhum aviso de cookies em `/admin`; `robots.txt` bloqueia `/admin/`; prazo vencido (cookie com `ultimo` de 2 h 1 min atrás, assinado com o segredo do `.env.local`) leva ao login com a mensagem; login sem JavaScript.
**Where**: `e2e/admin-acesso.spec.ts`, `e2e/admin.ts`
**Depends on**: T4, T7
**Reuses**: `e2e/db.ts`, `e2e/ferramentas.ts`
**Requirement**: AU-01, AU-04, AU-05

**Done when**:

- [x] Cobre C1, C2, C3, C4, C5, C6, C17, C18, C19, C20, C21, C22, C23, C24 e C35 (e2e) em `e2e/admin-acesso.spec.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `test(e07): login, bloqueio e proteção no navegador [E7/T8]`

---

### T9: Recuperação e convite com o Mailpit

**What**: e2e: pedir o link para um e-mail com conta e para um sem conta (mesma resposta, só um e-mail no Mailpit); abrir o link do e-mail em português, trocar a senha, entrar com a nova; usar o mesmo link de novo → "Este link não vale mais"; senhas diferentes e curtas; quarto pedido em 15 min não manda e-mail; `pnpm admin:criar` contra o Supabase local cria o usuário, o perfil `admin` e manda o convite; o convite leva a criar a senha e entrar; o mesmo e-mail de novo recusa; cadastro público recusado pelo Auth.
**Where**: `e2e/admin-senha.spec.ts`
**Depends on**: T5, T6
**Reuses**: `e2e/mailpit.ts`, `e2e/admin.ts`
**Requirement**: AU-02, AU-03

**Done when**:

- [x] Cobre C7, C8, C9, C10, C11, C12, C13, C14 e C16 (e2e) em `e2e/admin-senha.spec.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `test(e07): recuperação de senha e convite no navegador [E7/T9]`

---

### T10: Moldura no navegador e foto da captura

**What**: e2e logado: o menu a 1440 px; a foto `captures/admin-painel.running.png` tirada numa janela de 1440 × 1182 (o tamanho da captura); item atual marcado em cada seção; a 390 px, "Menu" abre, Esc fecha e o foco volta; só teclado com "Pular para o conteúdo"; axe sem violações; alvos de 44 px; texto de 18 px; de 320 a 1440 px sem rolagem lateral; `<h1>` das três seções.
**Where**: `e2e/admin-moldura.spec.ts`, `.specs/features/e07-admin-acesso/captures/admin-painel.running.png`
**Depends on**: T7
**Reuses**: `e2e/admin.ts`, `e2e/pages.spec.ts` (axe e medidas)
**Requirement**: AU-06

**Done when**:

- [x] Cobre C27, C28, C29, C30, C31 e C32 (e2e) em `e2e/admin-moldura.spec.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `test(e07): moldura do painel no navegador [E7/T10]`

---

## Checks

**C1** - Login certo abre a sessão e leva a `voltar` (começando com `/admin`) ou a `/admin/agenda` (AU-01, AC 1)
Proof: run unit | ✓ entrar with the right password goes to voltar or to the agenda
Proof: run e2e | ✓ admin acesso the right password opens the page in voltar

**C2** - E-mail ou senha errados: "E-mail ou senha incorretos.", com o e-mail mantido (AU-01, AC 2)
Proof: run unit | ✓ entrar with a wrong email or password shows one message and keeps the email
Proof: run e2e | ✓ admin acesso a wrong password shows one message and keeps the email

**C3** - Sexta tentativa errada em 15 minutos bloqueia o e-mail por 15 minutos, mesmo com a senha certa (AU-01, AC 3)
Proof: run db | ok rate_limit_count reads the count without adding to it
Proof: run unit | ✓ entrar refuses the email after five wrong passwords even with the right one
Proof: run e2e | ✓ admin acesso six wrong passwords block the email even with the right one
Proof: run unit | ✓ entrar keeps the block for 15 minutes from the sixth attempt after the errors leave the window
Proof: run db | ok a mark 901 seconds old is outside the 15 minute window

**C4** - Conta sem perfil não entra (AU-01, AC 4)
Proof: run unit | ✓ entrar signs out an account without a profile
Proof: run e2e | ✓ admin acesso an account without a profile cannot enter

**C5** - "Sair" encerra a sessão e mostra "Você saiu do painel." (AU-01, AC 5)
Proof: run unit | ✓ sair ends the session and goes to the login with the message
Proof: run e2e | ✓ admin acesso sair ends the session

**C6** - `voltar` fora de `/admin` é ignorado (AU-01, AC 6)
Proof: run unit | ✓ entrar ignores a voltar outside admin
Proof: run e2e | ✓ admin acesso an outside voltar goes to the agenda

**C7** - Pedido de link responde sempre a mesma frase (AU-02, AC 1)
Proof: run unit | ✓ pedirLink answers the same sentence with or without an account
Proof: run e2e | ✓ admin senha the reset request answers the same with or without an account

**C8** - E-mail em português com link para `/admin/redefinir-senha`, válido por 1 hora e de uso único (AU-02, AC 2)
Proof: run e2e | ✓ admin senha the reset email is in portuguese and links to the reset page
(O mesmo teste envelhece o envio do link: com 61 minutos ele é recusado, com 59 ainda vale.)

**C9** - Senha nova válida troca a senha, encerra as outras sessões e leva à Agenda (AU-02, AC 3)
Proof: run unit | ✓ trocarSenha changes the password signs out other sessions and goes to the agenda
Proof: run e2e | ✓ admin senha a new password works and the old one no longer does

**C10** - Link vencido ou usado: "Este link não vale mais. Peça um novo." (AU-02, AC 4)
Proof: run unit | ✓ trocarSenha with an invalid link shows that it no longer works
Proof: run e2e | ✓ admin senha a used link no longer works

**C11** - Senhas diferentes ou curtas não trocam a senha (AU-02, AC 5)
Proof: run unit | ✓ trocarSenha refuses different or short passwords next to the field
Proof: run e2e | ✓ admin senha different or short passwords are refused

**C12** - Mais de 3 pedidos em 15 minutos não mandam outro e-mail (AU-02, AC 6)
Proof: run unit | ✓ pedirLink sends no fourth email in 15 minutes
Proof: run e2e | ✓ admin senha a fourth request in 15 minutes sends no email

**C13** - `admin:criar` cria o usuário, o perfil admin e manda o convite (AU-03, AC 1)
Proof: run e2e | ✓ admin senha admin criar creates the user the admin profile and sends the invite

**C14** - E-mail que já tem conta não cria outra (AU-03, AC 2)
Proof: run unit | ✓ admin criar refuses an email that already has an account
Proof: run e2e | ✓ admin senha admin criar refuses an existing email

**C15** - Sem nome, sem e-mail ou e-mail inválido: erro, nada criado (AU-03, AC 3)
Proof: run unit | ✓ admin criar fails without a name or a valid email and creates nothing

**C16** - Cadastro público desligado (AU-03, AC 4)
Proof: run e2e | ✓ admin senha public sign up is refused

**C17** - Sem sessão, `/admin` leva ao login com `voltar`, salvo as três telas de acesso (AU-04, AC 1)
Proof: run unit | ✓ decidirAdmin sends a visitor without a session to the login with voltar
Proof: run e2e | ✓ admin acesso without a session the admin goes to the login with voltar

**C18** - `X-Robots-Tag: noindex, nofollow` e a marca `robots` em todo `/admin` (AU-04, AC 2)
Proof: run unit | ✓ adminProxy sets the noindex header on every admin response
Proof: run e2e | ✓ admin acesso every admin page has the noindex header and meta

**C19** - Nenhuma ferramenta, nenhum evento e nenhum aviso de cookies em `/admin` (AU-04, AC 3)
Proof: run unit | ✓ ferramentas loads no tool on the admin
Proof: run unit | ✓ AvisoCookies does not show on the admin
Proof: run e2e | ✓ admin acesso the admin loads no tool and shows no cookie notice

**C20** - Com sessão, `/admin` leva a `/admin/agenda` (AU-04, AC 4)
Proof: run unit | ✓ decidirAdmin sends a signed in person from admin to the agenda
Proof: run e2e | ✓ admin acesso admin goes to the agenda

**C21** - Com sessão, `/admin/login` leva a `/admin/agenda` (AU-04, AC 5)
Proof: run unit | ✓ decidirAdmin sends a signed in person from the login to the agenda
Proof: run e2e | ✓ admin acesso the login goes to the agenda when signed in

**C22** - `/admin` fora do sitemap e bloqueado no `robots.txt` (AU-04, AC 6)
Proof: run unit | ✓ regrasDeRobots blocks admin in production
Proof: run e2e | ✓ admin acesso robots blocks admin and the sitemap leaves it out

**C23** - 2 horas sem uso encerram a sessão com "Sua sessão expirou. Entre de novo." (AU-05, AC 1)
Proof: run unit | ✓ sessao expires after two hours without activity
Proof: run e2e | ✓ admin acesso an inactive session goes to the login with the expired message

**C24** - 12 horas desde o login encerram a sessão mesmo com uso (AU-05, AC 2)
Proof: run unit | ✓ sessao expires twelve hours after the login even with activity
Proof: run e2e | ✓ admin acesso a session older than twelve hours goes to the login

**C25** - Cada página ou ação renova o prazo de 2 horas (AU-05, AC 3)
Proof: run unit | ✓ sessao renews the two hours on activity and keeps the start

**C26** - Ação com a sessão vencida não roda (AU-05, AC 4)
Proof: run unit | ✓ exigirEquipe refuses an action with an expired session

**C27** - O menu lateral bate com a captura, salvo as diferenças aprovadas (AU-06, AC 1)
Proof: run e2e | ✓ admin moldura the side menu at 1440 px matches the capture
Proof: browser captures/admin-painel.running.png

**C28** - Só "Agenda", "Vitrine" e "Leads", com o item atual marcado e `aria-current` (AU-06, AC 2)
Proof: run unit | ✓ MenuAdmin shows only agenda vitrine and leads and marks the current one
Proof: run e2e | ✓ admin moldura each section marks its item

**C29** - Inicial, nome e "Sair" embaixo do menu (AU-06, AC 3)
Proof: run unit | ✓ MenuAdmin shows the initial the name and sair
Proof: run e2e | ✓ admin moldura the menu shows the name of the person and sair

**C30** - Abaixo de 1024 px, "Menu" abre por cima, fecha com "Fechar", Esc e ao escolher, e o foco volta (AU-06, AC 4)
Proof: run unit | ✓ MenuAdmin below 1024 px opens and closes the menu and returns the focus
Proof: run e2e | ✓ admin moldura at 390 px the menu opens closes with escape and returns the focus

**C31** - Teclado, "Pular para o conteúdo", 44 px, 18 px, AA, sem animação com movimento reduzido, 320 a 1440 px sem rolagem lateral (AU-06, AC 5)
Proof: run e2e | ✓ admin moldura works by keyboard with the skip link and no axe violations
Proof: run e2e | ✓ admin moldura has 44 px targets and 18 px text
Proof: run e2e | ✓ admin moldura has no horizontal scroll from 320 to 1440 px

**C32** - `<h1>` com o nome da seção em `/admin/agenda`, `/admin/vitrine` e `/admin/leads` (AU-06, AC 6)
Proof: run unit | ✓ secoes admin each section has its h1
Proof: run e2e | ✓ admin moldura each section has its h1

**C33** - Auth ou banco fora: mensagem de indisponível, sem contar a tentativa (Edge Cases)
Proof: run unit | ✓ entrar with the auth down shows the unavailable message and counts nothing

**C34** - Perfil apagado com a sessão aberta: a sessão acaba na próxima requisição (Edge Cases)
Proof: run unit | ✓ exigirEquipe signs out a session whose profile was removed

**C35** - Login, recuperação e "Sair" sem JavaScript (Edge Cases)
Proof: run e2e | ✓ admin acesso the login and sair work without javascript
Proof: run e2e | ✓ admin senha the password reset works without javascript

**C36** - As páginas do painel não registram erro no servidor (achado F4 da verificação: o `Date.now()` do supabase-js antes da requisição)
Proof: run e2e | ✓ admin moldura panel pages log no server error

---

## Handoff

**Dispatched:** 2026-12-19 - lote 1 (fases 1 e 2, T1 a T6) para um sub-agente de execução: returned (T1 a T6 em 02bfe7e..61dda58; unit 561, e2e 228, db 143); 2026-12-19 - lote 2 (fases 3 e 4, T7 a T10) para um sub-agente de execução: returned (T7 a T10 em 043b38c..07c8849; unit 565, e2e 260, db 143); 2026-12-19 - Verifier (validate.md) sobre 1d1f495: sent; 2026-12-19 - sub-agente das telas (verify-screens.md, captures/admin-painel.png) sobre 1d1f495: sent
**Settled mid-build:** 2026-12-19 - AU-02 AC 4: o link de redefinição só é gasto quando a senha nova é enviada (as duas senhas são conferidas antes do `verifyOtp`), então o aviso "Este link não vale mais" aparece no envio, e de imediato só quando falta o `token_hash`; assim um leitor de e-mail que abre o link não o gasta. Os links dos e-mails usam `{{ .RedirectTo }}` para seguir o site que pediu. 2026-12-19 - no T9, o proxy passou de `getClaims()` a `getUser()`, porque uma sessão encerrada em outro navegador ainda passava (registrado no design). 2026-12-19 - correção da verificação (F1): os erros do login e a marca do bloqueio passam a ser gravados no instante exato (`rate_limit_mark`, migração 0027), porque o `hit_rate_limit` arredonda para fatias de 900 s; o bloqueio vale 15 minutos contados da sexta tentativa (chave `bloqueio:login:<e-mail>`). F4: `exigirEquipe()` chama `connection()` antes do cliente do Supabase.
**Walked:** 2026-12-19 - no navegador (build de produção, porta 3100): `pnpm admin:criar` criou a conta e mandou o convite; o link do e-mail abriu "Criar nova senha", a senha salva levou a /admin/agenda com o menu (Agenda ativa, Vitrine, Leads, nome e Sair); a 390 px o botão Menu abriu e fechou o menu; Vitrine navegou; Sair levou a /admin/login?motivo=saiu; /admin/leads sem sessão levou ao login com `voltar`. Nada fora do spec.
