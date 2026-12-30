# E14b Domínio e e-mail corretos Specification

**Approved**: 2026-12-30 - user: "Aprovar, corrigir e publicar" (resposta a "Aprovar a especificação e as 2 tarefas da correção do domínio e do e-mail?", opção que inclui enviar ao GitHub, juntar na `main` e publicar, com a troca do e-mail no banco de produção)

## Problem Statement

O domínio da clínica é `centroauditivoplenitude.com.br`, e `https://www.centroauditivoplenitude.com.br` já abre o site (consulta de 2026-12-30). O código, a documentação e a linha de `settings` em produção usam `plenitudecentroauditivo.com.br`, que não existe no DNS. O site mostra um e-mail que não recebe mensagens, os avisos de agendamento iriam para ele, e o site nunca se abriria ao Google no domínio verdadeiro.

## Goals

- [ ] O site e os avisos usam `contato@centroauditivoplenitude.com.br`, caixa que existe no Zoho.
- [ ] O endereço oficial no código é `https://www.centroauditivoplenitude.com.br`.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Trocar `NEXT_PUBLIC_SITE_URL` em produção | É o que abre o site ao Google (AD-051); espera a troca dos textos provisórios e as travas do checklist de lançamento |
| Conta da Luciana, horários, Resend e Supabase Auth | Etapas próprias de `docs/lancamento/checklist-lancamento.md` |
| Página A Clínica em 1024 px e textos provisórios | Outras correções |
| Migration 0008 e especificações antigas | São histórico; a correção do banco vai em migration nova |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Caixa de e-mail | `contato@centroauditivoplenitude.com.br` | Usuário, 2026-12-30: "corrigi, ja existi no zoho" | y - usuário |
| E-mail dos avisos | O mesmo do site | É assim hoje: as duas colunas têm o mesmo valor | y (código) |
| Linha de `settings` já ajustada à mão | Fica como está | A migration só troca o valor antigo exato | y (padrão técnico) |
| Identificador dos convites de calendário | Passa ao domínio novo | Não há nenhum agendamento em produção (consulta de 2026-12-30) | y (consulta) |

**Open questions:** none

---

## User Stories

### P1: Falar com a clínica pelo e-mail certo ⭐ MVP

**User Story**: Como paciente, quero ver o e-mail verdadeiro da clínica, para que a minha mensagem chegue.

**Why P1**: O e-mail mostrado hoje não existe.

**Acceptance Criteria**:

1. WHEN as migrations são aplicadas a um banco com o e-mail antigo THEN `settings.email` e `settings.notification_email` SHALL ser `contato@centroauditivoplenitude.com.br`.  <!-- DO-01 -->
2. IF uma das duas colunas tem outro valor THEN a migration SHALL manter esse valor.  <!-- DO-02 -->
3. WHEN uma pessoa abre `/privacidade` THEN o sistema SHALL mostrar `contato@centroauditivoplenitude.com.br`.  <!-- DO-03 -->
4. IF `settings` não tem e-mail de aviso THEN o sistema SHALL usar `contato@centroauditivoplenitude.com.br`.  <!-- DO-04 -->

**Independent Test**: abrir Contato e Privacidade e ler o e-mail.

### P1: Reconhecer o domínio verdadeiro ⭐ MVP

**User Story**: Como clínica, quero que o site reconheça o nosso domínio, para poder abrir ao Google no lançamento.

**Why P1**: Com o nome trocado, a abertura ao Google nunca aconteceria.

**Acceptance Criteria**:

1. WHILE o site está em produção e `NEXT_PUBLIC_SITE_URL` é `https://www.centroauditivoplenitude.com.br`, the system SHALL tratar o endereço como oficial.  <!-- DO-05 -->
2. WHILE `NEXT_PUBLIC_SITE_URL` é outro endereço, inclusive `https://www.plenitudecentroauditivo.com.br`, the system SHALL tratar o endereço como provisório e manter `noindex, nofollow`.  <!-- DO-06 -->
3. The código, os testes, o CI e os documentos vigentes SHALL não citar `plenitudecentroauditivo.com`, salvo a migration 0008, a 0035 e os testes que provam a troca.  <!-- DO-07 -->

**Independent Test**: os testes de `dominio.ts`.

---

## Edge Cases

- IF a migration falha THEN o fluxo "Produção" SHALL parar antes de publicar o site, como já faz hoje.  <!-- comportamento existente em deploy.yml -->

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| DO-01 | P1: E-mail certo | Execute | Implemented |
| DO-02 | P1: E-mail certo | Execute | Implemented |
| DO-03 | P1: E-mail certo | Execute | Implemented |
| DO-04 | P1: E-mail certo | Execute | Implemented |
| DO-05 | P1: Domínio verdadeiro | Execute | Implemented |
| DO-06 | P1: Domínio verdadeiro | Execute | Implemented |
| DO-07 | P1: Domínio verdadeiro | Execute | Implemented |

**Coverage:** 7 total, 7 mapped to tasks, 0 unmapped

---

## Sources

- AD-051 em `.specs/STATE.md` - o site só se abre ao Google no endereço oficial
- Consultas de 2026-12-30 ao DNS, ao site e a `settings` em produção

---

## Success Criteria

- [ ] Depois da entrada na `main` autorizada, `/contato` em produção mostra o e-mail certo e uma consulta só de leitura confirma as duas colunas.
- [ ] O site continua com `noindex` até a troca autorizada de `NEXT_PUBLIC_SITE_URL`.
