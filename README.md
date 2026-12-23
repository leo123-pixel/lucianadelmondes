# Plenitude Centro Auditivo · site institucional

Site da Plenitude Centro Auditivo (Campo Grande, MS), clínica de audiologia de Luciana Delmondes, Fonoaudióloga, representante oficial Beltone. Projeto da Onbind.

O site apresenta a clínica, leva à avaliação auditiva e mostra a linha Beltone como vitrine, sem venda online.

## Estado

Etapa 1 em construção, épico a épico, com a skill `tlc-spec-driven`. Comece por:

- `docs/plan/PLAN.md`: épicos, backlog, estimativas, ordem de entrega e definição de pronto.
- `docs/plan/QUESTIONS-AND-RISKS.md`: perguntas abertas e riscos.
- `docs/plan/DATA-MODEL.md` e `docs/plan/ROUTES.md`.
- `.specs/`: specs, tarefas e decisões (`STATE.md`).

## Rodar localmente

### Requisitos

- Node.js 22.22 ou mais novo (linha 22) ou 24.15 ou mais novo.
- pnpm 10 (`corepack enable` usa a versão do `package.json`).
- Docker rodando, para o Supabase local.

A CLI do Supabase vem como dependência de desenvolvimento: não precisa instalar à parte.

### Primeira vez

1. Instale as dependências:

   ```bash
   pnpm install
   ```

2. Suba o Supabase local (a primeira vez baixa as imagens e leva alguns minutos):

   ```bash
   pnpm db:start
   ```

3. Crie o `.env.local` a partir do exemplo:

   ```bash
   cp .env.example .env.local
   ```

   Preencha com os valores de `pnpm exec supabase status -o env`:

   | Variável                               | Valor                   |
   | -------------------------------------- | ----------------------- |
   | `NEXT_PUBLIC_SITE_URL`                 | `http://localhost:3000` |
   | `NEXT_PUBLIC_SUPABASE_URL`             | `API_URL`               |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `PUBLISHABLE_KEY`       |
   | `SUPABASE_SERVICE_ROLE_KEY`            | `SERVICE_ROLE_KEY`      |

   As demais são opcionais no ambiente local. Sem uma obrigatória, o servidor não sobe e o erro diz qual falta.

4. Rode o site em http://localhost:3000:

   ```bash
   pnpm dev
   ```

O Studio do banco fica em http://127.0.0.1:54323 e os e-mails enviados localmente em http://127.0.0.1:54324.

### Comandos

| Comando                               | O que faz                                                    |
| ------------------------------------- | ------------------------------------------------------------ |
| `pnpm dev`                            | Servidor de desenvolvimento                                  |
| `pnpm build`                          | Build de produção                                            |
| `pnpm typecheck`                      | Checagem de tipos                                            |
| `pnpm lint`                           | ESLint, sem aceitar avisos                                   |
| `pnpm format:check`                   | Confere a formatação (Prettier); `pnpm format` corrige       |
| `pnpm test`                           | Testes unitários e de componentes (Vitest)                   |
| `pnpm test:e2e`                       | Testes ponta a ponta (Playwright) contra o build de produção |
| `pnpm test:velocidade`                | Mede as 7 páginas com o Lighthouse, num build próprio        |
| `pnpm lancamento:conferir <endereço>` | Confere o site publicado; só lê páginas                      |
| `pnpm db:start`                       | Sobe o Supabase local; `pnpm db:stop` para                   |
| `pnpm db:reset`                       | Recria o banco local aplicando as migrations                 |
| `pnpm db:test`                        | Testes do banco (pgTAP)                                      |
| `pnpm db:types`                       | Regenera `src/lib/supabase/types.ts` a partir do banco local |

Para o Playwright, instale o navegador uma vez com `pnpm exec playwright install chromium`.

## Lançamento e uso

- `docs/lancamento/checklist-lancamento.md`: o que fazer, em ordem, e as travas.
- `docs/lancamento/checklist-cffa-lgpd.md`: conformidade, para a clínica conferir e assinar.
- `docs/guia-da-clinica.md`: guia do painel para a clínica.

## Fontes de verdade

Em conflito: Manual de Marca > PRD > telas > briefing.

| Caminho                      | Conteúdo                                                 |
| ---------------------------- | -------------------------------------------------------- |
| `docs/brand/`                | Manual de Marca e logos (pendente)                       |
| `docs/PRD.md`                | PRD de 2026-12-09                                        |
| `docs/design/`               | Canvas de telas e capturas por tela                      |
| `docs/beltone/`              | Material oficial autorizado pelo distribuidor (pendente) |
| `docs/briefing/`             | Briefing original da cliente (pendente)                  |
| `docs/prompt-claude-code.md` | Instruções da Onbind para o desenvolvimento              |

## Stack

Next.js (App Router, TypeScript estrito) · Supabase (Postgres, Auth, Storage, RLS) · Vercel · Resend · Tailwind CSS.
