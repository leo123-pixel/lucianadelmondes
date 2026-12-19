# E7 Admin: acesso Design

**Spec**: `.specs/features/e07-admin-acesso/spec.md`
**Status**: Approved (com as tarefas, 2026-12-19)

---

## Architecture Overview

O Supabase Auth guarda a senha, a sessão e os links de e-mail. O site acrescenta três coisas que o Auth não faz do jeito pedido: o bloqueio por tentativas (com `hit_rate_limit`), o prazo de 2 e 12 horas (um cookie assinado com o início e a última atividade) e a regra de equipe (`profiles`, como nas políticas RLS).

```mermaid
graph TD
    R[requisição /admin] --> P[proxy.ts: adminProxy]
    P -->|sem sessão| L[/admin/login?voltar=]
    P -->|prazo vencido| X[sair + /admin/login?motivo=expirou]
    P -->|ok| H[X-Robots-Tag + renova a atividade]
    H --> LY[admin/painel/layout.tsx]
    LY -->|sem perfil| X2[sair + /admin/login?motivo=sem-acesso]
    LY --> M[Menu lateral + página]
    A[Server Action do admin] --> G[exigirEquipe: sessão, prazo e perfil]
    LI[entrar] --> RL[hit_rate_limit login:email]
    LI --> AU[supabase.auth.signInWithPassword]
    LI --> S[cookie admin_sessao assinado]
    RS[pedir link] --> RL2[hit_rate_limit recuperar:email]
    RS --> AU2[auth.resetPasswordForEmail]
    CLI[pnpm admin:criar] --> SR[service role: inviteUserByEmail + profiles]
```

---

## Code Reuse Analysis

### Existing Components to Leverage

| Component | Location | How to Use |
| --- | --- | --- |
| `createClient` (servidor) | `src/lib/supabase/server.ts` | Sessão do Auth nas páginas e ações |
| `createServiceClient` | `src/lib/supabase/service.ts` | `admin:criar`, contagem de tentativas |
| `checkRateLimit` / `hit_rate_limit` | `src/lib/security/rate-limit.ts` | Bloqueio do login e dos pedidos de link |
| `proxy.ts` | `src/proxy.ts` | Ganha o ramo de `/admin` |
| `Logo`, `Button`, `TextField` | `src/components/site/logo.tsx`, `src/components/ui/` | Tela de login e menu |
| `ehRotaPessoal` | `src/lib/analytics/ferramentas.ts` | Passa a valer também para `/admin` |
| `AvisoCookies` | `src/components/site/aviso-cookies.tsx` | Não aparece em `/admin` |
| `regrasDeRobots` | `src/lib/seo/indexacao.ts` | Ganha `Disallow: /admin/` |
| Mailpit | `e2e/mailpit.ts` | Lê os e-mails do Auth nos e2e |

### Integration Points

| System | Integration Method |
| --- | --- |
| Supabase Auth | `@supabase/ssr` no proxy e no servidor; `supabase/config.jsonc` com o cadastro público desligado e os modelos de e-mail em português (`supabase/templates/`) |
| Links de e-mail | `redirect_to` = `<site>/admin/redefinir-senha`; a página troca o código pela sessão (`exchangeCodeForSession` ou `verifyOtp` com `token_hash`) |

---

## Components

### `sessaoAdmin`

- **Purpose**: Criar, ler e renovar o cookie `admin_sessao` (`{ inicio, ultimo }`, assinado com HMAC-SHA256) e decidir se venceu.
- **Location**: `src/lib/admin/sessao.ts`
- **Interfaces**: `criarSessao(agora)`, `lerSessao(valor, agora)` → `{ estado: "ok" | "inativa" | "longa" | "invalida", renovada }`
- **Dependencies**: segredo derivado de `BOOKING_TOKEN_SECRET` com o rótulo `"admin-sessao"` (sem variável nova)

### `adminProxy`

- **Purpose**: Proteger `/admin`, pôr o cabeçalho e renovar a atividade.
- **Location**: `src/lib/admin/proxy.ts`, chamado de `src/proxy.ts`
- **Interfaces**: `decidirAdmin({ caminho, temUsuario, sessao })` → `"seguir" | { redirecionar, sair }` (função pura)

### `exigirEquipe`

- **Purpose**: Guarda das páginas e das Server Actions do admin: sessão do Auth, prazo do cookie e linha em `profiles`.
- **Location**: `src/lib/admin/equipe.ts`
- **Interfaces**: `exigirEquipe()` → `{ userId, nome, papel }` ou `redirect()`

### Telas de acesso

- **Location**: `src/app/admin/(acesso)/login`, `recuperar-senha`, `redefinir-senha`; ações em `src/lib/admin/acesso.ts`
- **Interfaces**: `entrar`, `pedirLink`, `trocarSenha`, `sair` (Server Actions com `useActionState`, funcionam sem JavaScript)

### `MenuAdmin` e moldura

- **Location**: `src/app/admin/(painel)/layout.tsx`, `src/components/admin/menu-admin.tsx`
- **Reuses**: `Logo`, tokens do E1; ícones em SVG inline como no site

### `admin:criar`

- **Location**: `scripts/admin-criar.mjs`, `package.json`
- **Interfaces**: `pnpm admin:criar --nome "<nome>" --email "<e-mail>"`

---

## Data Models

Nada novo no banco. Cookie `admin_sessao` = `base64url(JSON{inicio,ultimo}).assinatura`, `httpOnly`, `secure` em produção, `sameSite=lax`, `path=/admin`.

Chaves de `hit_rate_limit`: `login:<e-mail em minúsculas>` (janela 900 s, limite 5 erros) e `recuperar:<e-mail>` (900 s, 3).

---

## Error Handling Strategy

| Error Scenario | Handling | User Impact |
| --- | --- | --- |
| Auth ou banco fora | Não conta a tentativa | "Não conseguimos entrar agora. Tente de novo em alguns minutos." |
| Cookie `admin_sessao` ausente ou adulterado com sessão do Auth | Trata como vencido | Volta ao login |
| Link de recuperação inválido | Sem sessão | "Este link não vale mais. Peça um novo." |

---

## Tech Decisions

| Decision | Choice | Rationale |
| --- | --- | --- |
| Prazos de 2 e 12 horas | Cookie assinado próprio, conferido no proxy e em `exigirEquipe` | Os prazos de sessão do Supabase hospedado dependem do plano; o cookie vale em qualquer plano e é testável |
| Contar só os erros | `hit_rate_limit` chamado depois de uma senha errada; antes de tentar, uma leitura da contagem (`rate_limit_count`, migration nova só de leitura) | A sexta tentativa é recusada mesmo com a senha certa, sem contar os acertos |
| Conta nova | `inviteUserByEmail` com `redirect_to` para `/admin/redefinir-senha` | A pessoa cria a própria senha; ninguém a vê |
| Equipe | `profiles` lido no layout e em `exigirEquipe`, não no proxy | Uma consulta por página, não por arquivo estático |
| Usuário no proxy | `getUser()` (pergunta ao Auth), não `getClaims()` | Decidido no T9: com `getClaims()` uma sessão encerrada em outro navegador ainda passava pelo proxy (AU-02 AC 3); custa uma chamada ao Auth por requisição do `/admin` |
