# Regras do projeto para agentes

Leia antes de qualquer tarefa. Detalhes em `docs/prompt-claude-code.md` e `docs/PRD.md`.

## Processo

- Use a skill `tlc-spec-driven` (em `.claude/skills/tlc-spec-driven`). Specs e tarefas ficam em `.specs/features/<épico>/`.
- Nada é implementado sem `**Approved**:` escrito com as palavras do usuário no `spec.md` e no `tasks.md`.
- Uma tarefa por vez. Ao fim de cada uma: `pnpm lint`, `pnpm typecheck`, testes e, se tocar o banco, `supabase test db`. Um commit por tarefa com o ID (ex.: `[E1-04/T3]`).
- Push, deploy e mudanças no banco remoto só com autorização explícita para essa ação.

## Conformidade CFFa (inegociável)

- Nunca: "grátis", "gratuito", "teste grátis", preço, "R$", parcelamento, desconto, promoção, sorteio, "compre", urgência, promessa de resultado, diagnóstico online.
- Nunca "Dra.". "Especialista em Audiologia" e o número do CRFa só via flags em `settings`, desligadas por padrão.
- Rodapé de toda página pública e landing: Plenitude Centro Auditivo, CNPJ 66.299.768/0001-16, Luciana Delmondes, Fonoaudióloga.
- Toda página de modelo: "A indicação do aparelho depende da avaliação auditiva e da adaptação com a fonoaudióloga."
- Depoimento só com autorização registrada. Lista de termos proibidos única em `src/lib/compliance/forbidden-terms.ts`.

## Marca

- Só a paleta e as fontes do Manual. Ouro nunca como texto sobre off-white (use bronze). Cinzel só em caixa alta, sem negrito. Italianno no máximo uma vez por página.
- Logo oficial sem alteração. Nada de fotos de banco de imagens.
- Material Beltone só o autorizado, em área própria, sem recolorir nem misturar com a logo Plenitude.

## Voz

pt-BR. Institucional em "nós". Primeira pessoa da Luciana só na seção da fundadora e em artigos assinados. Tom acolhedor, nunca de loja.

## Técnico

- Fuso `America/Campo_Grande` em toda regra de agenda; instantes em UTC no banco.
- RLS em todas as tabelas. `hearing_aid_models` não tem coluna de preço.
- WCAG 2.1 AA, texto de leitura ≥ 18 px, alvos ≥ 44 px, `prefers-reduced-motion` respeitado.
- Palestras corporativas estão fora desta versão: sem rotas, tabelas ou tarefas.
