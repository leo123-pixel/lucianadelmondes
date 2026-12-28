# E5c Tipos de atendimento em produção Specification

**Approved**: 2026-12-28 - user: "Aprovar e enviar" (resposta a "Você aprova a especificação e as 2 tarefas do cadastro dos tipos de atendimento, e autoriza o envio dos commits deste trabalho para a branch `claude/intelligent-shannon-2skzx7` no GitHub?")

## Problem Statement

A tabela `appointment_types` está vazia em produção (consulta de 2026-12-28), porque os 6 tipos da AD-031 só existem em `supabase/seed.sql`, que nunca roda no banco remoto. Sem eles, `/agendar` abre sem nenhum atendimento para escolher e ninguém consegue agendar. O painel não cria tipos, então a clínica também não resolve isso sozinha.

## Goals

- [ ] O banco de produção recebe os 6 tipos já aprovados pelo mesmo caminho das outras mudanças de banco: uma migration.
- [ ] Os tipos têm uma única fonte: o banco local e o de produção recebem as mesmas linhas.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Cadastrar os horários de atendimento | AD-031: a produção começa sem regra; a Luciana cadastra os dela em "Disponibilidade", no painel |
| Tela no painel para criar ou editar tipos | Não está na Etapa 1; uma mudança de duração vai em migration nova |
| Contas, segredos e e-mails de produção | `docs/lancamento/checklist-lancamento.md`, itens 2, 4, 5 e 7 |
| Categorias e artigos do blog | Outra parte do seed, ligada ao conteúdo do lançamento |
| Entrada na `main` e aplicação em produção | Ação remota: pede autorização própria, depois da verificação |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Tipos, durações e modalidades | Os 6 da tabela do AC 1 | AD-031 (Q33) e AD-013 | y - AD-031 |
| Nomes e descrições | Os da captura de `/agendar` | AD-033 (Q40) | y - AD-033 |
| Durações provisórias | Seleção e teste (60 min) e manutenção (30 min) entram como internos, fora do site | A Luciana ainda não confirmou as duas; internos, não chegam ao paciente | y - AD-031 |
| Folga entre atendimentos | 0 minuto em todos | É o valor do seed de hoje e o padrão da tabela | y (código) |
| Caminho | Migration `0034_tipos_de_atendimento`; as linhas saem de `supabase/seed.sql` | O fluxo "Produção" já aplica migrations; manter as duas cópias violaria o `slug` único e poderia divergir | y (código) |
| Tipo que já exista no banco | Fica como está | Uma linha existente pode ter sido ajustada de propósito | y (padrão técnico) |

**Open questions:** none - as decisões de produto vêm da AD-031 e da AD-033.

---

## User Stories

### P1: Escolher o atendimento no site ⭐ MVP

**User Story**: Como paciente, quero ver os atendimentos da clínica em `/agendar`, para começar o meu agendamento.

**Why P1**: Sem os tipos, a agenda online não funciona em produção.

**Acceptance Criteria**:

1. WHEN as migrations são aplicadas a um banco sem tipos THEN o banco SHALL ter exatamente os 6 tipos ativos abaixo, com folga de 0 minuto.  <!-- TA-01 -->

| Ordem | Nome | `slug` | Descrição | Minutos | Modalidade | No site |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Avaliação auditiva | `avaliacao-auditiva` | Conversa, exames e resultado explicado | 40 | Presencial e teleconsulta | Sim |
| 2 | Seleção e teste de aparelho | `selecao-e-teste-de-aparelho` | (vazia) | 60 | Presencial | Não |
| 3 | Adaptação de aparelho | `adaptacao` | Seleção, ajuste e orientação de uso | 60 | Presencial | Sim |
| 4 | Retorno e acompanhamento | `retorno-e-ajuste` | Para quem já é paciente | 30 | Presencial e teleconsulta | Sim |
| 5 | Manutenção e limpeza | `manutencao-e-limpeza` | (vazia) | 30 | Presencial | Não |
| 6 | Tampão sob medida | `tampao` | Natação, EPI ou pós-cirúrgico | 30 | Presencial | Sim |

2. IF um tipo com o mesmo `slug` já existe THEN a migration SHALL manter a linha existente sem mudança e criar só os tipos que faltam.  <!-- TA-02 -->
3. The migration 0034 SHALL deixar `availability_rules` sem nenhuma linha nova.  <!-- TA-03 -->
4. WHEN uma pessoa abre `/agendar` THEN o sistema SHALL oferecer, nesta ordem, só "Avaliação auditiva", "Adaptação de aparelho", "Retorno e acompanhamento" e "Tampão sob medida".  <!-- TA-04 -->
5. WHILE não há horário livre, o passo "Dia e horário" SHALL mostrar "No momento não há horários livres para este atendimento. Fale com a clínica pelo WhatsApp." e o link "Falar no WhatsApp".  <!-- TA-05 -->

**Independent Test**: refazer o banco local do zero e abrir `/agendar`: os 4 atendimentos aparecem.

---

## Edge Cases

- IF a migration falha THEN o fluxo "Produção" SHALL parar antes de publicar o site, como já faz hoje.  <!-- comportamento existente em .github/workflows/deploy.yml, sem mudança -->

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| TA-01 | P1: Escolher o atendimento no site | Execute | Implementing |
| TA-02 | P1: Escolher o atendimento no site | Execute | Implementing |
| TA-03 | P1: Escolher o atendimento no site | Execute | Implementing |
| TA-04 | P1: Escolher o atendimento no site | Execute | Implementing |
| TA-05 | P1: Escolher o atendimento no site | Execute | Implementing |

**Coverage:** 5 total, 5 mapped to tasks, 0 unmapped

---

## Sources

- AD-013, AD-031 e AD-033 em `.specs/STATE.md` - tipos, durações, modalidades, nomes e descrições
- `supabase/seed.sql` - as linhas de hoje, só no banco local

---

## Success Criteria

- [ ] Depois da entrada na `main` autorizada, uma consulta só de leitura em produção mostra os 6 tipos e nenhuma regra de disponibilidade criada pela migration.
- [ ] `/agendar` em produção mostra os 4 atendimentos do site.
