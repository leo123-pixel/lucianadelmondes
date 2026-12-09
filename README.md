# Plenitude Centro Auditivo · site institucional

Site da Plenitude Centro Auditivo (Campo Grande, MS), clínica de audiologia de Luciana Delmondes, Fonoaudióloga, representante oficial Beltone. Projeto da Onbind.

O site apresenta a clínica, leva à avaliação auditiva e mostra a linha Beltone como vitrine, sem venda online.

## Estado

Planejamento. Nenhum código de produto ainda. Comece por:

- `docs/plan/PLAN.md`: épicos, backlog, estimativas, ordem de entrega e definição de pronto.
- `docs/plan/QUESTIONS-AND-RISKS.md`: perguntas abertas e riscos.
- `docs/plan/DATA-MODEL.md` e `docs/plan/ROUTES.md`.
- `.specs/`: specs da skill `tlc-spec-driven` e decisões (`STATE.md`).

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

## Stack prevista

Next.js (App Router, TypeScript estrito) · Supabase (Postgres, Auth, Storage, RLS) · Vercel · Resend · Tailwind CSS.
