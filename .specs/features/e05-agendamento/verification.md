# E5 Agendamento público verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at cbc5721
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `slots.test.ts` `starts at each interval start and steps until the visit fits` | yes - grade exata, folga e passo de 20 min |
| C2 | `slots.test.ts` `leaves out times under the minimum notice` | yes - 10:00 exato fica, 09:30 sai |
| C3 | `slots.test.ts` `leaves out times overlapping a block an appointment or external busy` | yes - os 3 tipos de ocupação, `pendente` e `cancelado` |
| C4 | `slots.test.ts` `keeps a time that only touches a busy range` | yes |
| C5 | `slots.test.ts` `ignores a rule outside its valid dates` | yes - inclui o dia do limite |
| C6 | `slots.test.ts` `gives the same utc instants in any process time zone` | yes - UTC, Tóquio e Los Angeles, com o instante fixado |
| C7 | `slots.test.ts` `keeps the campo grande date after 20:00` | yes |
| C8 | `slots.test.ts` `offers days up to the horizon and none after` | yes - 30 dias, último 30/01, sem 31/01 |
| C9 | `free-times.test.ts` `returns nothing for an inactive or offline type` | yes |
| C10 | `free-times.test.ts` `returns only dates and start instants`; `horarios.spec.ts` `api answers dates and times without anyone's data` | yes |
| C11 | `0017_agenda_publica.test.sql` `anon reads no agenda table but appointment types` | yes |
| C12 | `free-times.test.ts` `throws agenda unavailable when the database fails`; `route.test.ts` `answers 503 when the agenda is unavailable` | yes |
| C13 | `agendar.spec.ts` `agendar lists the online types with description and duration in order` | yes - ordem, nome, descrição e duração vindos do banco |
| C14 | `agendar.spec.ts` `agendar tipo param selects that type on step 1` | yes |
| C15 | `fluxo.test.tsx` `keeps step 1 and asks for a type` | yes |
| C16 | `agendar.spec.ts` `agendar avaliacao asks presencial or teleconsulta` | yes |
| C17 | `agendar.spec.ts` `agendar presential only type skips to step 3 with step 2 done` | yes |
| C18 | `agendar.spec.ts` `agendar step 3 shows free days and campo grande times` | yes - o oráculo é `formatTime` do próprio código, ancorado por `timezone.test.ts` e C58 |
| C19 | `agendar.spec.ts` `agendar step 4 asks name whatsapp email and consent linking privacidade` | yes |
| C20 | `fluxo.test.tsx` `voltar keeps earlier choices` | yes - passos 4, 3 e 2 |
| C21 | `fluxo.test.tsx` `moves focus to the step title and marks the current step` | yes |
| C22 | `agendar.spec.ts` `agendar books a presential evaluation by keyboard and shows the confirmation at 390/1440` | yes |
| C23 | `agendar.spec.ts` `agendar books a presential evaluation by keyboard and shows the confirmation at 390/1440` | yes - endereço lido de `public_settings` |
| C24 | `agendar.spec.ts` `agendar teleconsulta confirmation says the clinic sends the call link` | yes |
| C25 | `horario-step.test.tsx` `says there is no free time with the whatsapp link` | yes |
| C26 | `fluxo.test.tsx` `shows the load error and tentar de novo fetches again` | yes |
| C27 | `agendar.spec.ts` `agendar every control has a 44 px target` | no - mede só os passos 1 a 4, a 1280 px; passo 5, estado de erro ("Tentar de novo", WhatsApp) e 390 px ficam de fora |
| C28 | `0018_book_appointment.test.sql` `book_appointment saves patient appointment and two tokens`; `agendar.spec.ts` `agendar saves the booking with source utm and consent` | yes - o pgTAP fixa `ends_at`; no e2e `ends_at` só é `> início` e todo tipo do seed tem folga 0 |
| C29 | `validate.test.ts` `gives a message for each wrong field`; `agendar.spec.ts` `agendar invalid data saves nothing and keeps what was typed` | yes |
| C30 | `book.test.ts` `honeypot saves nothing and answers booked` | yes |
| C31 | `book.test.ts` `sixth booking from an ip in an hour is rate limited` | yes |
| C32 | `agendar.spec.ts` `agendar taken time returns to step 3 with new times and keeps the data` | yes |
| C33 | `book.test.ts` `start outside the free times is treated as taken` | yes - meu exemplo com o motor real confirma antecedência e horizonte |
| C34 | `book.test.ts` `modality the type does not allow saves nothing`; `0017_agenda_publica.test.sql` `appointment with a modality the type does not allow is rejected` | yes |
| C35 | `book.test.ts` `saves the active model from the slug and null otherwise` | no - o caso "inativo" não existe no teste: o fake devolve null para todo slug que não é `beltone-envision`, e o filtro `is_active` de `repository.ts` não é exercido por nenhum e2e |
| C36 | `0018_book_appointment.test.sql` `book_appointment reuses the patient with the same whatsapp` | no - os dois envios usam o mesmo `consent_at` e o mesmo `consent_version`, então a atualização desses 2 campos não é provada |
| C37 | `book.test.ts` `database failure answers the error and keeps the data` | yes para a mensagem; "com os dados" não é asserido nesse teste (só em `fluxo.test.tsx` `an error or invalid answer keeps the data on step 4`, fora da prova) |
| C38 | `landing.spec.ts` `landing card shows the next four days with free times` | yes |
| C39 | `landing.spec.ts` `landing card picking a day shows that day's times` | yes |
| C40 | `landing.spec.ts` `landing card asks name whatsapp email and consent` | yes |
| C41 | `landing.spec.ts` `landing card links ver outros dias to agendar with the evaluation` | yes |
| C42 | `landing.spec.ts` `landing card books with source landing-avaliacao and shows the confirmation` | no - a confirmação só é conferida pelo título e pelo e-mail; tipo, modalidade, data e hora por extenso, endereço e a frase do AC 10 não |
| C43 | `cartao-landing.test.tsx` `without free times shows the whatsapp message and no form` | yes |
| C44 | `link.spec.ts` `link reschedule shows the appointment and free times` | yes |
| C45 | `0019_link_agendamento.test.sql` `reschedule moves the appointment and swaps both tokens`; `link.spec.ts` `link reschedule moves the appointment and swaps the tokens` | yes |
| C46 | `link.spec.ts` `link cancel shows the appointment and the cancel button` | yes |
| C47 | `0019_link_agendamento.test.sql` `cancel sets cancelado and marks the token used`; `link.spec.ts` `link cancel cancels after sim cancelar` | yes |
| C48 | `link.spec.ts` `link with a bad signature or unknown hash answers 404` | yes - assinatura trocada, token assinado sem linha e lixo |
| C49 | `link.test.ts` `expired used or cancelled reads as expired`; `0019_link_agendamento.test.sql` `reschedule and cancel answer expired for a used or past token`; `link.spec.ts` `link expired used or cancelled says the link no longer works` | yes |
| C50 | `link.test.ts` `inside the deadline reads as deadline and refuses changes`; `0019_link_agendamento.test.sql` `reschedule and cancel refuse inside the deadline`; `link.spec.ts` `link under 24 hours offers no action` | yes |
| C51 | `0019_link_agendamento.test.sql` `reschedule to a taken time keeps the old time`; `link.spec.ts` `link reschedule to a taken time keeps the old time` | yes - o e2e não confere que o horário tomado saiu da lista (só `reagendar.test.tsx`, fora da prova) |
| C52 | `link.spec.ts` `link pages are noindex and show no patient data` | yes |
| C53 | `0017_agenda_publica.test.sql` `settings booking_horizon_days defaults to 30 and must be positive` | yes |
| C54 | `0017_agenda_publica.test.sql` `appointment with a modality the type does not allow is rejected` | yes - insert e update, service role e admin |
| C55 | `0019_link_agendamento.test.sql` `only service_role executes the booking functions` | yes |
| C56 | `0018_book_appointment.test.sql` `an overlapping second booking answers taken`; `agenda-db.spec.ts` `two simultaneous bookings save exactly one` | yes |
| C57 | `0005_seed.test.sql` `seed types carry the q40 names and descriptions` | yes |
| C58 | `agendar.spec.ts` `agendar shows campo grande times in a tokyo browser` | yes |
| C59 | `slots.test.ts` `leaves out a day with no free time` | yes |
| C60 | `fluxo.test.tsx` `another type clears modality and time` | yes |
| C61 | `0019_link_agendamento.test.sql` `a reschedule token works only once` | yes |
| C62 | `agendar.spec.ts` `agendar without javascript shows the types and the whatsapp line` | yes |
| C63 | `pages.spec.ts` `no page contains a forbidden term or Dra` | no - varre só `/agendar` no passo 1, a landing sem estado e o 404 do link; as páginas de reagendar e cancelar (válidas, vencidas, no prazo) e os passos 2 a 5 não entram |
| C64 | `pages.spec.ts` `no horizontal overflow at 320px at both font scales` | no - mesma lista de páginas do C63 |
| C65 | `pages.spec.ts` `every page passes axe` | no - mesma lista de páginas do C63 |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| A captura de `/agendar` desenha "Avaliação auditiva" já escolhida ao abrir; o spec (AC 3, C15) e a tela abrem sem escolha, e a diferença não está em `## Differences from the source` | `captures/agendar.png` (cartão 1 com borda e fundo ouro) contra `agendar.running.png` e `fluxo.tsx:74-76` (`tipoInicial` só pelo `?tipo=`) | decidir com o usuário: listar a diferença em `## Differences from the source`, ou abrir com o primeiro tipo escolhido e ajustar AC 3 com um critério novo | 0587970 - a captura desenha o estado de BK-03 AC 2 (tipo escolhido por `?tipo=`), que C14 prova; a linha `**Walked:**` passa a abrir `/agendar?tipo=avaliacao-auditiva` e o sub-agente de telas refaz a foto na rodada 2. Abrir `/agendar` sem parâmetro com a avaliação já escolhida seria critério novo: vai ao usuário |
| O cartão da landing pede "E-mail", tem a caixa de aceite e o link "Ver outros dias", que `landing.png` não desenha; a decisão está aprovada em Q37 e Q38 (AD-033), mas não em `## Differences from the source` | `captures/landing.png` (só Nome, WhatsApp e o texto "Ao confirmar, você concorda...") contra BK-05 AC 3 e AC 4 | acrescentar 2 linhas em `## Differences from the source` com `Confirmed: y - AD-033` | 0587970 - `## Differences from the source` ganha as linhas de Q37 e Q38 com `y - AD-033` (e a do depoimento só autorizado, `y - AD-024`, achada pelo sub-agente de telas); C13 e C38 pela rodada 2 de telas |
| Nenhum teste prova que `ends_at` inclui a folga do tipo, na gravação nem no reagendamento: todo tipo do seed tem `buffer_minutes = 0`, e o e2e só assere `ends_at > início` | `0018_book_appointment.test.sql` (40 min = só duração); `0019_link_agendamento.test.sql` (30 min); `agendar.spec.ts:331` `toBeGreaterThan(início)`; meu exemplo no banco (tipo 30 + 15 min) passou: 09:30 deu `taken`, 09:45 deu `ok` | no pgTAP, um tipo com `buffer_minutes > 0`: `ends_at` = início + duração + folga em `book_appointment` e em `reschedule_appointment`, e um início dentro da folga devolve `taken` | 0587970 - C28 `ok book_appointment ends at start plus duration plus buffer` e C45 `ok reschedule ends at start plus duration plus buffer` (tipo de 30 + 15 min); o e2e de C28 assere `ends_at` = início + duração + folga |
| C36 não prova a atualização de `consent_at` e `consent_version` do paciente repetido | `0018_book_appointment.test.sql` - `pg_temp.agenda` fixa `'2027-05-01 10:00-04'` e `'v-teste'` nos dois envios; o `ok` só confere `consent_version = 'v-teste'` | passar `consent_at` e `consent_version` diferentes no segundo envio e asserir os novos valores | 0587970 - C36 `ok book_appointment reuses the patient with the same whatsapp` envia outro `consent_at` e `v-teste-2` e assere os novos |
| C35 não cobre o modelo inativo; o filtro `is_active` do repositório não tem teste | `book.test.ts` - fake `activeModelId` devolve null para qualquer slug que não seja `beltone-envision`; `repository.ts:122` `.eq("is_active", true)`; nenhum e2e usa `?modelo=` até a gravação | e2e em `/agendar?modelo=<slug>` que grava `interest_model_id` com modelo ativo e null depois de `setModelActive(slug, false)` | 0587970 - C35 `✓ agendar saves the active model from modelo and null for an inactive or unknown one` (modelo inativo criado só para o teste) |
| C42 confere a confirmação do cartão só pelo título e pelo e-mail | `landing.spec.ts` `landing card books with source landing-avaliacao...` - `toContainText("landing@teste.local")` | asserir no cartão "Avaliação auditiva", "Presencial", `formatLongDateTime(instante)`, o endereço de `public_settings` e a frase "Enviamos a confirmação para ..." inteira | 0587970 - C42 assere tipo, "Presencial", data e hora por extenso, endereço de `public_settings` e a frase inteira |
| C27 não mede todo controle do fluxo: passo 5, estado de erro ("Tentar de novo", "Falar no WhatsApp") e estado sem horário ficam de fora, e só na largura padrão | `agendar.spec.ts` `agendar every control has a 44 px target` - para no passo 4 | medir também o passo 5 e os estados de erro e sem horário (rota mockada), a 390 e a 1440 px | 0587970 - C27 `✓ agendar every control has a 44 px target at 390` e `at 1440`: passos 1 a 5, aviso de passo e estados de erro e sem horário (rota mockada) |
| A varredura de conformidade (C63, C64, C65) não inclui as páginas de reagendar e cancelar com token válido, vencido ou no prazo, nem os passos 2 a 5 de `/agendar` | `e2e/pages.spec.ts:42` - `ALL_PAGES` tem só `/agendar` e `/agendamento/link-invalido` deste épico | criar tokens com `bookWithLinks` e somar as 4 vistas do link à varredura; percorrer os passos de `/agendar` antes do axe e da medida de 320 px | 0587970 - C63, C64 e C65 varrem também as 4 páginas do link (reagendar, cancelar, vencido, prazo; cada uma conferida pelo título ou aviso) e os passos 2 a 5 de `/agendar` |
| C37 e C51 citam testes que não asserem a parte "com os dados" e "com os horários novos" do critério | `book.test.ts` `database failure...` não olha a tela; `link.spec.ts` `link reschedule to a taken time...` não confere a lista nova | somar à prova de C37 `fluxo.test.tsx` `an error or invalid answer keeps the data on step 4` e à de C51 `reagendar.test.tsx` `a taken time keeps the old one and shows the warning with the new times`, ou asserir isso nos testes citados | 0587970 - C37 soma `✓ booking flow an error or invalid answer keeps the data on step 4`; C51 soma `✓ reschedule a taken time keeps the old one and shows the warning with the new times` |

Exemplos próprios rodados no HEAD (descartados, não commitados): no motor, visita que preenche a faixa inteira (08:00 a 08:40 com 40 min) é oferecida; antecedência com segundos (agora 05:59:30, 2 h) mantém 08:00, e agora 06:00:30 tira 08:00; horizonte de 400 dias atravessando o ano e 29/02/2028 dá 399 dias com o último em 02/02/2029; sem regra, lista vazia; e-mail de 254 caracteres aceito e de 255 recusado, nome de 80 aceito e de 81 recusado; `bookAppointment` com o motor real aceita o início exatamente na antecedência e no último dia do horizonte e trata como tomado 30 min antes e uma semana depois. No banco, tipo com folga de 15 min: `ends_at` inclui a folga, início dentro da folga dá `taken` e encostado no fim dá `ok`; o paciente repetido teve `consent_at` e `consent_version` atualizados. Na API, `/api/horarios` com tipo interno, desconhecido ou vazio responde `200 {"days":[]}`, e a lista real vai de 15/12/2026 a 12/01/2027 (hoje mais 29) às 17:08 de Campo Grande. Link com formato válido sem assinatura correta e com `%` malformado responde 404. Nenhuma regra quebrou.
