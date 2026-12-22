# E8 Admin: agenda verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at f7bcfbf (97 pass; o 1 fail é a foto do C1, deixada para `screens.md`)
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `admin-agenda.spec.ts` `lists from today on in order of start` | yes (a foto fica com `screens.md`) |
| C2 | `lista-agendamentos.test.tsx` `shows every field of a row and leaves out a missing model and source`; `admin-agenda.spec.ts` `a row shows the time in campo grande and every field` | yes |
| C3 | `periodo.test.ts` `gives each period in campo grande time and reverses the past`; `admin-agenda.spec.ts` `each period lists only its appointments` | yes |
| C4 | `leitura.test.ts` `filters by status inside the period`; `admin-agenda.spec.ts` `the status filter keeps the period` | yes |
| C5 | `lista-agendamentos.test.tsx` `shows anteriores and proximos only when there is a page`; `admin-agenda.spec.ts` `51 appointments take two pages` | yes para 51; com 50 na segunda página a tela erra (achado 1) |
| C6 | `lista-agendamentos.test.tsx` `shows the empty message`; `admin-agenda.spec.ts` `an empty period shows the empty message` | yes |
| C7 | `atendimento-selecionado.test.tsx` `shows the fields the actions and the closing sentence`; `admin-agenda.spec.ts` `choosing a row opens the panel` | yes |
| C8 | `contato.test.ts` `opens the full number with the country code`; `admin-agenda.spec.ts` `whatsapp opens the conversation in a new tab` | yes |
| C9 | `contato.test.ts` `shows only the area code and the first digit`; `admin-agenda.spec.ts` `the visible text never has the full number` | yes |
| C10 | `admin-agenda.spec.ts` `below 1024 px the panel sits under the list without side scroll` | yes |
| C11 | `status.test.ts` `offers only the valid changes of each status`; `admin-agenda.spec.ts` `the panel offers only the valid changes` | yes |
| C12 | `status.test.ts` `leaves realizado and faltou out before the start`; `admin-agenda.spec.ts` `a future appointment cannot be realizado or faltou` | yes |
| C13 | `mudar-status.test.ts` `saves a valid change and says status atualizado`; `admin-agenda.spec.ts` `a saved status shows in the panel and in the list` | yes |
| C14 | `pagina-agenda.test.tsx` `asks before cancelling with name day and time`; `admin-agenda.spec.ts` `voltar keeps the appointment` | yes |
| C15 | `mudar-status.test.ts` `cancels and emails only the patient`; `admin-agenda.spec.ts` `cancelling sends the patient one email and the clinic none` | yes |
| C16 | `admin-agenda.spec.ts` `a cancelled time is offered again on the site` | yes |
| C17 | `mudar-status.test.ts` `refuses when the saved status is no longer the one on the screen`; `admin-agenda.spec.ts` `a change made in another window is refused` | yes |
| C18 | `mudar-status.test.ts` `keeps the cancellation and logs when the email fails`; `mudar-status.test.ts` `keeps the cancellation when the patient has no email` | no - os dois testes fixam o código `cancelado-sem-email`, a gravação e o log; nenhum fixa a frase "Atendimento cancelado. Não conseguimos mandar o e-mail ao paciente agora." |
| C19 | `0029_status_agendamento.test.sql` `every status change outside the list is refused for the team`; `0029_status_agendamento.test.sql` `realizado and faltou are refused before the start`; `0029_status_agendamento.test.sql` `the service role is not held by the status rule` | yes |
| C20 | `0029_status_agendamento.test.sql` `a status change records who the old and the new status`; `admin-agenda.spec.ts` `the audit log has the person and both statuses` | yes |
| C21 | `disponibilidade.test.ts` `groups equal days and shows the break the notice and the deadline`; `cartao-disponibilidade.test.tsx` `shows the summary and editar regras`; `admin-agenda-regras.spec.ts` `the card in the menu shows the saved rules` | yes no primeiro desenho; o cartão fica errado depois de salvar (achado 2) |
| C22 | `form-disponibilidade.test.tsx` `shows monday to sunday with the saved values`; `admin-agenda-regras.spec.ts` `the page opens with the saved rules` | yes |
| C23 | `form-disponibilidade.test.tsx` `adds a range to the chosen day` | yes |
| C24 | `form-disponibilidade.test.tsx` `removes only the chosen range` | yes |
| C25 | `0030_save_availability.test.sql` `save_availability replaces rules and settings together`; `0030_save_availability.test.sql` `save_availability changes nothing when one range is invalid`; `0030_save_availability.test.sql` `save_availability is refused for the reception and the visitor`; `admin-agenda-regras.spec.ts` `saving shows disponibilidade salva` | yes |
| C26 | `admin-agenda-regras.spec.ts` `the site offers only the new times` | yes |
| C27 | `disponibilidade.test.ts` `finds appointments not fully inside a range`; `admin-agenda-regras.spec.ts` `appointments outside the new hours stay and are listed` | no - o cálculo e o caso n = 1 estão presos; a frase do critério ("<n> agendamentos futuros ficaram fora do novo horário. Eles continuam marcados.") não é conferida em teste nenhum |
| C28 | `form-disponibilidade.test.tsx` `shows the end before start error next to the range`; `admin-agenda-regras.spec.ts` `an inverted range changes nothing in the database` | yes |
| C29 | `form-disponibilidade.test.tsx` `shows the overlap error next to the day`; `disponibilidade.test.ts` `accepts ranges that only touch` | yes |
| C30 | `form-disponibilidade.test.tsx` `refuses anything but whole numbers from 0 to 168` | yes |
| C31 | `form-disponibilidade.test.tsx` `offers only the five steps`; `disponibilidade.test.ts` `refuses a step outside the list` | yes |
| C32 | `admin-agenda-regras.spec.ts` `a day without ranges has no times on the site` | yes |
| C33 | `pagina-agenda.test.tsx` `leva a bloquear horario`; `admin-agenda-regras.spec.ts` `bloquear horario opens the blocks page` | yes |
| C34 | `bloqueios.test.ts` `covers whole days in campo grande time`; `bloqueios.test.ts` `saves whole days and says bloqueio salvo` | yes |
| C35 | `bloqueios.test.ts` `covers some hours of one day in campo grande time` | yes |
| C36 | `admin-agenda-regras.spec.ts` `a blocked day has no times on the site`; `admin-agenda-regras.spec.ts` `blocked hours take only the times that touch them` | yes |
| C37 | `lista-bloqueios.test.tsx` `lists the appointments that stay in the period`; `admin-agenda-regras.spec.ts` `a block over an appointment saves and lists it` | yes |
| C38 | `bloqueios.test.ts` `leaves out the finished ones and orders by start` | yes para o corte e a ordem; período e motivo são conferidos em `lista-bloqueios.test.tsx` `shows the period and the reason of each block`, que o check não cita |
| C39 | `lista-bloqueios.test.tsx` `asks before deleting with the period`; `admin-agenda-regras.spec.ts` `voltar keeps the block` | yes |
| C40 | `bloqueios.test.ts` `deletes and says bloqueio apagado`; `admin-agenda-regras.spec.ts` `deleting a block brings the times back` | yes (o unit confere o código, o e2e a frase e os horários) |
| C41 | `form-bloqueio.test.tsx` `shows the end before start error` | yes (o caso igual está em `bloqueios.test.ts` `refuses an end before or at the start`) |
| C42 | `form-bloqueio.test.tsx` `refuses a block that already ended` | yes |
| C43 | `form-bloqueio.test.tsx` `refuses 201 characters and accepts 200`; `admin-agenda-regras.spec.ts` `the reason never reaches the site` | yes |
| C44 | `mudar-status.test.ts` `with the database down says it could not save`; `form-disponibilidade.test.tsx` `with the database down says it could not save`; `bloqueios.test.ts` `with the database down says it could not save` | no - disponibilidade e bloqueio conferem a frase; o de status confere só o código `erro`, e a página não mostra a frase quando a leitura seguinte também falha |
| C45 | `acoes.test.ts` `do nothing with an expired session`; `admin-agenda.spec.ts` `an expired session saves nothing and goes to the login` | yes (o unit percorre todas as ações exportadas; o e2e, só a de status) |
| C46 | `bloqueios.test.ts` `saves once when sent twice`; `mudar-status.test.ts` `saves once when sent twice`; `admin-agenda-regras.spec.ts` `sending the same block twice saves one` | yes |
| C47 | `bloqueios.test.ts` `keeps both days of a period over midnight`; `admin-agenda-regras.spec.ts` `a block over midnight takes times from both days` | yes |
| C48 | `pagina-agenda.test.tsx` `shows not found and the list for a missing appointment`; `admin-agenda.spec.ts` `a missing appointment shows not found and the list` | yes |
| C49 | `admin-agenda.spec.ts` `the list filters and status work without javascript`; `admin-agenda-regras.spec.ts` `the rules and the blocks work without javascript` | yes |
| C50 | `admin-agenda.spec.ts` `has no axe violations 44 px targets and 18 px text`; `admin-agenda-regras.spec.ts` `both pages have no axe violations 44 px targets and 18 px text` | yes |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| A última página fica vazia quando o total cai para um múltiplo de 50: "Nenhum agendamento neste período.", sem "Anteriores", com 50 agendamentos no filtro (AL-01, AC 5 e 6) | `src/lib/admin/agenda/leitura.ts:102` só volta à página 1 com `PGRST103`, e quando o deslocamento é igual ao total o banco devolve uma lista vazia sem erro; `src/components/admin/agenda/lista-agendamentos.tsx:36` sai antes da paginação. Exemplo próprio no navegador: 51 "faltou", página 2, mudar o único para "realizado" -> 0 linhas, mensagem de vazio, sem "Anteriores"; a página 1 tem 50. Pela leitura do código, `fora=1` (`leitura.ts:92`) tem o mesmo corte sem volta | quando a página pedida é maior que 1 e vem sem linhas, ler a última página que existe (nos dois ramos); teste com total 50 e página 2 | 488c2bd, C5 |
| O cartão "Disponibilidade" mostra uma linha "Intervalo" que não existe depois de salvar, até recarregar a página (AL-03, AC 1) | `src/components/admin/agenda/cartao-disponibilidade.tsx:19` usa o texto como `key`; dois grupos com o mesmo intervalo repetem a chave. Exemplo próprio no navegador: sexta até 17:00, salvar, voltar para 18:00, salvar -> "Intervalo 12:00 às 13:30" antes de "Seg a sex · 08:00 às 18:00" e outra vez depois; some ao recarregar | chave pela posição; teste que desenha de novo o cartão com regras de dois grupos e depois de um | 488c2bd, C21 |
| Com o banco fora ao salvar o status, a tela não diz que não salvou se a leitura seguinte também falha (Edge Cases) | `src/app/admin/(painel)/agenda/page.tsx:107-111`: o aviso só existe dentro do painel, que depende de `aberto`. Exemplo próprio: `aviso=erro` com as leituras recusadas mostra só "Não foi possível carregar a agenda. Tente de novo." | mostrar o aviso de `erro` fora do painel quando não há agendamento aberto; teste da página com as leituras fora | 488c2bd, C44 |
| C44: nenhum teste confere a frase "Não foi possível salvar. Tente de novo." na mudança de status | `src/lib/admin/agenda/mudar-status.test.ts:152` - `toBe("erro")`; a frase em `mudar-status.ts:34` pode mudar com tudo verde | conferir a frase na página com `aviso=erro` | 488c2bd, C44 |
| C18: nenhum teste confere a frase do cancelamento sem e-mail | `src/lib/admin/agenda/mudar-status.test.ts:133` e `:142` - só o código `cancelado-sem-email`; a frase em `mudar-status.ts:28` não aparece em teste nenhum | conferir a frase na página com `aviso=cancelado-sem-email` | 488c2bd, C18 |
| C27: a frase no plural, a única que o critério fixa, não tem teste | `e2e/admin-agenda-regras.spec.ts:260` confere só "1 agendamento futuro ficou..."; `avisoForaDoHorario` (`disponibilidade.ts:267`) não é citado em teste nenhum. Rodada à parte com n = 2, a frase sai certa | conferir `avisoForaDoHorario(2)` | 488c2bd, C27 |

## Own examples

- Quebraram: segunda página com total de exatamente 50; cartão redesenhado de dois grupos para um; volta da gravação com as leituras fora.
- Passaram: bloqueio de 28 a 29/02/2028; bloqueio de 23:00 às 23:59 (dia seguinte em UTC); bloqueio até 31/12/9999; sobreposição entre a 1ª e a 3ª faixa fora de ordem; nenhuma faixa com um agendamento futuro; "realizado" um segundo antes do início.
- Captura contra spec: nenhuma contradição fora de `## Differences from the source`. As medidas da tela ficam com `screens.md`.
