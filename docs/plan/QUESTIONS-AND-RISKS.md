# Perguntas e riscos

**Status**: Q3 a Q16 respondidas em 2026-12-09 ("ok para as recomendações, pode seguir"), registradas como AD-009 a AD-019 em `.specs/STATE.md`. Q1 e Q2 continuam abertas. Cada resposta vai para o `spec.md` do épico ou para `.specs/STATE.md` no mesmo dia.

## Perguntas

As recomendações abaixo valem como decisão, exceto Q1 e Q2, que dependem de uma ação de vocês.

Cada uma traz a recomendação primeiro.

| # | Pergunta | Recomendação | Afeta |
| --- | --- | --- | --- |
| Q1 | Onde fica o repositório no GitHub? | Repositório privado `plenitude-centro-auditivo` na organização da Onbind, vazio, para eu fazer o push do que está aqui | E0 |
| Q2 | Os arquivos `docs/brand/` (BRAND.md, Manual v1.3, logos), `docs/beltone/` e `docs/briefing/` podem ser enviados? | Enviar já. Sem o Manual, uso só a paleta e as fontes do PRD; sem a logo, um logotipo textual provisório | E1, E2, E3 |
| Q3 | Quais testes usamos? | Vitest para unidade e integração, Playwright para e2e, varredura CFFa e axe, pgTAP (`supabase test db`) para RLS | Todos |
| Q4 | Contas de Supabase, Vercel, Resend e Google: em nome da Onbind ou da clínica? | Organização da Onbind com a clínica como membro, transferível depois | E0-08 a E0-13 |
| Q5 | A seção "Como funciona" da Home está em primeira pessoa ("Começo pela sua história"). A regra de voz pede "nós" fora da seção da fundadora. | Trocar por "Começamos pela sua história" | E2 |
| Q6 | O formulário da página do modelo diz "Sem compromisso de compra." | Tirar a frase e manter "A conversa começa pela sua audição.", para não usar vocabulário de venda | E3 |
| Q7 | Os filtros da vitrine na tela são Todos, Discretos, Recarregáveis, Conectam ao celular, Perdas profundas. O PRD pede nível de tecnologia, grau de perda, recarregável e discreto. | Manter os chips da tela e trocar "Perdas profundas" por um grupo "Grau de perda" (leve, moderada, severa, profunda). Nível de tecnologia aparece no card, sem filtro | E3 |
| Q8 | O fluxo de agendamento da tela mostra 4 tipos; o PRD lista 7. | Os tipos vêm do banco; o público vê os marcados como "agendável online". Começamos com os 4 da tela; teleconsulta entra como modalidade | E5 |
| Q9 | A tela de categorias do blog tem 5; o PRD acrescenta "Tecnologia em aparelhos auditivos". | Seguir o PRD (6 categorias) | E10, E11 |
| Q10 | Um depoimento da Home usa "[NOME] · [EMPRESA]", herança das palestras. | Todos os depoimentos com primeiro nome e cidade (RF-06) | E2 |
| Q11 | O título "Conversas recuperadas" na seção de depoimentos pode soar como promessa de resultado (CFFa art. 11). | Trocar por "Quem já passou por aqui", que já é o rótulo da seção | E2 |
| Q12 | O rodapé diz "Teleconsulta para todo o MS"; a página de avaliação diz "para todo o MS e outras cidades". | Confirmar com a cliente; até lá, "Teleconsulta para todo o MS" | E1, E2 |
| Q13 | O clique em "Quero conhecer este aparelho" (WhatsApp) deve gravar um lead? Sem formulário não temos nome nem aceite LGPD. | O clique vira evento de analytics com o modelo; lead no banco só pelo formulário, que tem aceite | E3, E13 |
| Q14 | A recepção pode editar a vitrine? O PRD diz "agenda e leads, sem blog nem configurações". | Recepção só lê a vitrine | E4, E9 |
| Q15 | A sincronização com o Google Agenda entra na Etapa 1? | Etapa 2. O motor de slots já considera a tabela de ocupado externo, então ligar depois não muda o fluxo | E5, E8 |
| Q16 | Onde fica o controle "aumentar fonte" (RT-08)? Nenhuma tela o desenha. | Botão "A+" no topo do Header, ao lado do menu, alternando 100% e 112,5% e lembrando a escolha | E1 |

## Notas

- O prompt cita a skill `tlc-data-driven`; sua mensagem pediu `tlc-spec-driven`. Segui `tlc-spec-driven`, vendorizada em `.claude/skills/tlc-spec-driven` (MIT e CC-BY-4.0, origem em `VENDORED.md`).
- O pedido falou em "dra Luciana Delmondes". O site nunca usa "Dra." (CFFa art. 7, I), por isso o repositório se chama `plenitude-centro-auditivo`.

## Riscos técnicos

| Risco | Impacto | Mitigação |
| --- | --- | --- |
| `animation-timeline: view()` ainda não funciona em todos os navegadores (não confirmei o suporte atual no Firefox e no Safari) | Médio | Conteúdo visível por padrão; a animação só entra dentro de `@supports (animation-timeline: view())` e fora de `prefers-reduced-motion` |
| A lista de termos proibidos acerta palavras legítimas ("promoção da saúde", "parcela da população") | Médio | Lista de exceções revisada pela Onbind, coberta por testes (AD-003) |
| Quatro famílias de fonte e animações pesam no Lighthouse mobile | Alto | Só os pesos usados, subset latin, `display: swap`, pré-carga só da fonte do hero, CSS em vez de biblioteca de animação |
| Vercel Cron no plano Hobby roda no máximo uma vez por dia | Médio | Lembrete 24 h tolera um cron diário com janela de 24 a 48 h; com plano Pro, de hora em hora. Decidir com a Q4 |
| Mapa do Google embutido grava cookies antes do consentimento | Médio | Mapa estático com botão "Carregar mapa" e link "Como chegar" |
| Fotos e selo Beltone sem autorização | Alto | Placeholders centralizados; nada da Beltone é publicado sem o kit do distribuidor |
| OAuth do Google Agenda com escopo sensível pede verificação do app pelo Google | Médio | Etapa 2; iniciar a verificação cedo |
| Sem fotos da clínica no lançamento | Alto | Placeholders elegantes já previstos nas telas |
| Ninguém revisa a constraint de exclusão contra agendamentos cancelados | Médio | Constraint só vale para status diferente de `cancelado`; teste pgTAP cobre |
| A captura da Home mostra a logo como imagem quebrada | Baixo | Logo oficial entra assim que `docs/brand/logos/plenitude/` chegar |
