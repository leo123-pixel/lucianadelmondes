# E5b Reserva concorrente sem erro genérico Specification

**Approved**: 2026-12-20 - user: "Aprovar spec e tarefas" (resposta a "Aprova a spec e as 3 tarefas com as recomendações?")

## Problem Statement

O e2e `e2e/agenda-db.spec.ts` ("two simultaneous bookings save exactly one") falhou uma vez, sob a carga da suíte inteira, com `40P01 deadlock detected` vindo de uma das duas chamadas simultâneas a `book_appointment`. A causa é a restrição de exclusão `appointments_no_overlap` (0013): duas transações inserem cada uma a sua linha e só depois conferem o conflito, e cada uma passa a esperar o fim da outra. O Postgres aborta uma delas, o servidor recebe um erro e o paciente vê a mensagem genérica de falha, quando deveria ver "Este horário acabou de ser reservado" (AD-005). O mesmo vale para o reagendamento pelo link (`reschedule_appointment`, 0021), que move um agendamento com um `update` sujeito à mesma restrição.

## Goals

- [x] Nenhum envio concorrente de agendamento ou de reagendamento termina na mensagem genérica de erro: um grava, os outros recebem `taken`.
- [x] Nenhum `40P01` em 50 repetições, em paralelo, de um lote de envios simultâneos que disputam horários sobrepostos.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Editar migrations já aplicadas (0013, 0019, 0021) | Regra do projeto: a correção vai numa migration nova, `0028` |
| Escrita de agendamentos pelo painel (E8) | O E8 ainda não tem código; AD-046 registra que ele deve tomar a mesma trava |
| Cancelamento pelo link (`cancel_appointment`) | Só muda `status` para `cancelado`, o que libera horário e nunca viola a restrição |
| Bloqueios (`blocks`) e ocupação externa | Não estão na restrição de exclusão de `appointments` |
| Mudar textos da tela | A mensagem de `taken` já existe (AD-005); nada novo aparece para o paciente |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Abordagem (pergunta 1) | As duas: trava no banco (opção 1) como correção e nova tentativa no servidor (opção 2) como rede de segurança | A trava remove a causa; a nova tentativa cobre qualquer `40P01`/`40001` que ainda escape, sem custo para o caminho normal | y - AD-046 (pergunta 1, recomendação aceita) |
| Alcance da trava (pergunta 2) | Uma trava só para a agenda inteira (`pg_advisory_xact_lock` sobre `hashtextextended('agenda:horarios', 0)`), não uma por instante de início | O fim inclui a folga do tipo: 13:00 e 13:30 se sobrepõem com inícios diferentes, e uma trava por início deixaria essa corrida aberta. A clínica tem uma agenda só e cada gravação leva milissegundos | y - AD-046 (pergunta 2, recomendação aceita) |
| Reagendamento junto (pergunta 3) | Sim: `reschedule_appointment` toma a mesma trava e o servidor aplica a mesma nova tentativa | Mesma corrida, mesma restrição; ficar de fora deixaria o erro genérico no reagendar | y - AD-046 (pergunta 3, recomendação aceita) |
| Ordem das travas | A trava da agenda é a primeira coisa que as duas funções fazem; a trava por WhatsApp (`patient:`) de `book_appointment` vem depois | Com a da agenda sempre antes, nenhuma ordem inversa entre as duas pode formar ciclo | y (decorre da abordagem) |
| Quantas novas tentativas | Uma. Se a segunda chamada também falhar com `40P01` ou `40001`, o servidor devolve `taken` | Pedido no enunciado | y (enunciado) |
| Outros códigos de erro | Continuam no erro genérico, como hoje | Só conflito de concorrência significa "alguém pegou o horário" | y (enunciado) |
| Prova da concorrência | e2e com chamadas reais e simultâneas ao banco; o pgTAP roda numa transação só e prova apenas que a trava é tomada | Comentário de `e2e/agenda-db.spec.ts` | y (código) |

**Open questions:** none - as perguntas 1, 2 e 3 foram respondidas com as recomendações (AD-046).

---

## User Stories

### P1: Envios simultâneos sem erro genérico ⭐ MVP

**User Story**: Como paciente que envia o agendamento no mesmo instante que outra pessoa, quero receber "este horário acabou de ser reservado" e outros horários, não uma falha genérica.

**Why P1**: É o defeito observado; um erro genérico faz o paciente desistir ou ligar.

**Acceptance Criteria**:

1. WHEN várias chamadas a `book_appointment` pedem ao mesmo tempo horários que se sobrepõem THEN o banco SHALL gravar exatamente uma e devolver `{"status": "taken"}` às outras, sem erro `40P01`.  <!-- RC-01 -->
2. WHEN `book_appointment` é executada THEN ela SHALL tomar a trava de transação `hashtextextended('agenda:horarios', 0)` antes de gravar paciente ou agendamento.  <!-- RC-01 -->
3. WHEN chamadas a `reschedule_appointment` e a `book_appointment` disputam ao mesmo tempo horários que se sobrepõem THEN o banco SHALL gravar exatamente uma e devolver `{"status": "taken"}` às outras, sem erro `40P01`.  <!-- RC-02 -->
4. WHEN `reschedule_appointment` é executada THEN ela SHALL tomar a mesma trava antes de ler o token.  <!-- RC-02 -->
5. IF a gravação do agendamento falha com o código `40P01` ou `40001` THEN o servidor SHALL chamar `book_appointment` de novo uma única vez.  <!-- RC-03 -->
6. IF a segunda chamada também falha com `40P01` ou `40001` THEN o servidor SHALL tratar o envio como `taken`, e o formulário SHALL mostrar "Este horário acabou de ser reservado. Escolha outro, por favor." com os horários livres atualizados.  <!-- RC-03 -->
7. IF a gravação falha com qualquer outro código THEN o servidor SHALL manter o comportamento atual (mensagem genérica), sem nova tentativa.  <!-- RC-03 -->
8. IF o reagendamento falha com `40P01` ou `40001` duas vezes seguidas THEN o servidor SHALL tratá-lo como `taken`, como já faz quando a função devolve `taken`.  <!-- RC-03 -->
9. The system SHALL manter verdes o e2e "two simultaneous bookings save exactly one" e os testes pgTAP de `book_appointment` e do link.  <!-- RC-01 -->

**Independent Test**: Rodar `pnpm exec playwright test e2e/agenda-db.spec.ts --repeat-each=50 --workers=4` e ver todas as execuções verdes, sem `40P01`.

---

## Edge Cases

- IF dois envios do mesmo WhatsApp chegam juntos para horários diferentes que não se sobrepõem THEN o banco SHALL gravar os dois com um paciente só (comportamento atual, agora serializado pela trava da agenda).
- WHEN os horários pedidos ao mesmo tempo não se sobrepõem THEN o banco SHALL gravar todos (a trava só ordena, não recusa).

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| RC-01 | P1: Envios simultâneos | T1, T3 | Verified |
| RC-02 | P1: Envios simultâneos | T1, T3 | Verified |
| RC-03 | P1: Envios simultâneos | T2 | Verified |

**Coverage:** 3 total, 3 mapped to tasks, 0 unmapped; verificado em 2026-12-20.

---

## Sources

- Relato do usuário em 2026-12-20: falha única do e2e com `40P01` sob a suíte inteira; 30 execuções isoladas verdes
- `supabase/migrations/0013_agenda_agendamentos.sql` (`appointments_no_overlap`), `0019_book_appointment.sql`, `0021_notificacoes.sql` (`reschedule_appointment`)
- `src/lib/booking/book.ts`, `src/lib/booking/repository.ts`; AD-005 em `.specs/STATE.md`

---

## Success Criteria

- [x] 50 repetições em paralelo do lote concorrente sem nenhum `40P01` e sem erro genérico.
- [x] Suíte e2e inteira verde.
