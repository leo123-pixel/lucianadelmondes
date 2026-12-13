# E3 Vitrine Beltone pública Design

**Spec**: `.specs/features/e03-vitrine-beltone/spec.md` (aprovado em 2026-12-13)
**Decisões**: AD-002 (sem preço), AD-008 (rate limit no Postgres), AD-024 (marcadores), AD-027 (Q26 a Q32).

## Banco (só local)

Três migrations novas, nesta ordem, todas com RLS ligada:

| Migration | Conteúdo |
| --- | --- |
| `0002_catalogo.sql` | `set_updated_at()`; `hearing_aid_models`, `hearing_aid_media`, `apps_accessories`, `model_apps` como em `docs/plan/DATA-MODEL.md`; trigger `limit_featured_models` (no máximo 3 com `is_featured`); políticas `anon` de leitura só do que está ativo |
| `0003_leads.sql` | enum `lead_status`; `leads` sem nenhuma política (o `anon` não lê nem grava) |
| `0004_rate_limits.sql` | `rate_limits` sem política; função `hit_rate_limit(key, window_seconds, max)` `security definer`, executável só por `service_role`, que soma um na janela fixa e devolve se passou do limite |

As políticas de `recepcao` e `admin` dependem de `profiles`, `is_staff()` e `is_admin()`, que nascem no E4. Até lá, só o `service_role` passa por cima da RLS.

O seed (`supabase/seed.sql`) traz os 8 modelos do PRD na ordem da captura da vitrine, ativos, com rótulo, resumo e "Indicado para" da captura. A ficha (estilos, bateria, conexão, apps, grau de perda), as cores e o texto do perfil ficam como marcadores entre colchetes, como as capturas mostram. Em destaque: Envision, Serene e Rely, os três que a captura da Home desenha. Os apps HearMax, Tinnitus Calmer e HearPlus e o item "Acessórios sem fio" entram com a compatibilidade marcada como pendente.

Os tipos de `src/lib/supabase/types.ts` são gerados de novo com `pnpm db:types`.

## Leitura (`src/lib/catalog/`)

O mesmo padrão de `featured.ts`: uma função pura recebe um fetcher, e o fetcher padrão lê com a chave publicável, com timeout de 3 s. A regra que muda o que o visitante vê roda no código, não só na consulta, para os testes chegarem a ela:

- `models.ts`: `listActiveModels()` e `getActiveModel(slug)`, ordenados por `sort_order` e depois por nome. Lança `CatalogUnavailable` quando o banco falha, e a página mostra o estado de erro.
- `filters.ts`: `parseFiltro(value)` e `applyFiltro(models, filtro)`. São 4 filtros, e um valor desconhecido mostra todos.
- `selection.ts`: `otherModels(models, slug)` devolve até 3, destaques primeiro; `landingModels(models)` devolve os destaques, ou os 3 primeiros.
- `apps.ts`: `listActiveAppsWithModels()` traz os itens ativos, cada um com seus modelos ativos.

`featured.ts`, da Home, continua como está.

## Lead (`src/lib/leads/`, `src/lib/security/`)

- `validate.ts`: um schema zod. Nome com 2 a 80 caracteres; WhatsApp só com dígitos, 10 ou 11, com DDD da lista da Anatel; aceite obrigatório. A função devolve os erros por campo.
- `security/honeypot.ts`: o nome do campo-armadilha e o teste.
- `security/rate-limit.ts`: `checkRateLimit(key, { windowSeconds, max })` chama `hit_rate_limit` com o cliente service role. O IP vem de `x-forwarded-for`, com `x-real-ip` como alternativa.
- `create-lead.ts`: `createLead(input, deps)` segue esta ordem: honeypot (falsa confirmação), validação, aceite, rate limit `lead:<ip>` (5 por hora), duplicidade (mesmo WhatsApp e modelo em 24 h, que devolve a confirmação sem inserir) e insert. Uma falha devolve o erro de envio com os valores digitados. As dependências (repositório, rate limit, relógio) são injetadas para os testes unitários.
- `actions.ts` (`"use server"`): `submitLead(prevState, formData)` lê o formulário, os campos ocultos (origem, caminho, `utm_*`) e o IP, e chama `createLead`.

## Telas

- `src/components/ui/field.tsx`: `TextField` e `CheckboxField` com rótulo, erro ligado por `aria-describedby`, altura ≥ 44 px e texto ≥ 18 px.
- `src/components/vitrine/`: `filtros.tsx` (links com `aria-current`, funcionam sem JS), `lead-form.tsx` (`useActionState` sobre `submitLead`, `<form action>` que funciona sem JS), `ficha.tsx`, `galeria.tsx`, `apps-resumo.tsx` e `como-escolher.tsx` (as 4 etapas, também usadas na landing).
- `CardModelo` ganha "Indicado para" e o marcador "[Foto oficial <nome>]".
- Rotas:
  - `src/app/(site)/aparelhos-auditivos/page.tsx` (`searchParams.filtro`);
  - `src/app/(site)/aparelhos-auditivos/[modelo]/page.tsx` (404 com `notFound()`);
  - `src/app/(site)/aparelhos-auditivos/apps-e-acessorios/page.tsx`;
  - `src/app/(landing)/lp/aparelhos-auditivos/page.tsx`.

  Toda leitura é da requisição (`await connection()`).
- WhatsApp flutuante com o modelo: o `WhatsAppButton` do layout não aparece nos caminhos de página de modelo (`/aparelhos-auditivos/<slug>`, fora `apps-e-acessorios`), e a própria página do modelo desenha o botão com a mensagem que cita o aparelho. O `usePathname` também roda no servidor, então isso funciona sem JS. O 404 desse segmento (`[modelo]/not-found.tsx`) desenha o botão com a mensagem padrão.

## Testes

- O pgTAP cobre a tabela sem preço, o trigger dos destaques, a RLS do `anon`, a função de rate limit e o seed.
- O vitest cobre leitores, filtros, seleção, validação, `createLead` e componentes.
- O Playwright cobre as rotas, o 404, os filtros sem JS, o formulário sem JS (a linha confirmada no banco local pelo cliente service role, a partir de `.env.local`, num helper `e2e/db.ts` que também limpa `rate_limits` antes de cada envio) e a varredura de conformidade de `e2e/pages.spec.ts`.
- As fotos `captures/vitrine.running.png` e `captures/modelo.running.png` são tiradas numa janela de 1440 px de largura e da altura da captura.
