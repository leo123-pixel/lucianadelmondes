# E8 Agenda do painel screens

**Verifier**: independent sub-agent (author != verifier)
**Round**: 2

Round 1: foto tirada pelo verificador em HEAD 994d516, com `pnpm build` e `pnpm start --port 3300`, Supabase local, Chromium do Playwright numa janela de 1440 × 1000 com `deviceScaleFactor` 1 (o tamanho da captura, sem redimensionar), screenshot da janela. Conta de admin criada pelo service role como `criarConta` de `e2e/admin.ts` e apagada ao fim (nenhum perfil sobrou). Caminho do `**Walked:**`: entrar em `/admin/login`, abrir `/admin/agenda` e clicar em Maria Aparecida, o que leva a `/admin/agenda?id=<Maria>`. A página coube na janela (1440 × 1000, sem rolagem). A foto do verificador foi guardada fora do repositório; o `captures/admin-agenda.running.png` commitado é a foto do autor, em outro estado (lista com dados de e2e e outra "Maria" selecionada), e não foi julgado. Aplicadas as diferenças de `## Differences from the source` (AD-043, AD-044, AD-045, AD-046) e o que o `**Settled mid-build:**` diz do cartão "Disponibilidade" no menu.

Round 2: outro verificador refez só `captures/admin-agenda.running.png` (a única foto com linhas `differs`) em HEAD 0e5e376 (branch claude/blissful-cerf-a0r7vx), com `pnpm build` e `pnpm start --port 3300` (variáveis do `.env.local`), Supabase local, Chromium do Playwright (`chromium.launch()` sem opções) numa janela de 1440 × 1000 com `deviceScaleFactor` 1, screenshot da janela depois de `networkidle`. Conta de admin criada pelo service role como `criarConta` de `e2e/admin.ts`; dados do `**Walked:**`: Maria Aparecida (terça 22/12, 10:00, confirmado), Pedro Lima (terça 22/12, 13:30, pendente) e Helena Costa (quarta 23/12, 14:00, teleconsulta, pendente). Caminho: `/admin/login`, `/admin/agenda`, clique em Maria Aparecida, estado `/admin/agenda?id=<Maria>`; a página coube na janela, sem rolagem. Desta vez a foto do verificador é a commitada em `captures/admin-agenda.running.png`. Conta, pacientes e atendimentos apagados ao fim (nenhum perfil sobrou). Só as três linhas `differs` da rodada 1 foram reabertas, julgadas com o `## Differences from the source` atual (agora com AD-047); as linhas `same` ficaram como estavam.

| Screen | Compared with | Verdict | Finding |
| --- | --- | --- | --- |
| `captures/admin-agenda.running.png` | `captures/admin-agenda.png` | matches | foto retomada pelo verificador; rodada 2: as 3 linhas reabertas passaram a `same` |

### `captures/admin-agenda.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| layout: menu grafite à esquerda (~249 px), área off-white com o conteúdo, painel escuro à direita da área principal | same | |
| menu: logo no topo à esquerda com "PAINEL" em Cinzel maiúsculo ao lado | same | logo oficial de 44 px (AD-044); "PAINEL" começa em x 161 em vez de 78, porque a logo oficial é mais larga que a caixa da captura |
| menu: itens com ícone de traço fino e rótulo em Jost (Início, Agenda, Blog, Vitrine, Leads, Pacientes, Configurações) | same | só Agenda, Vitrine e Leads, em 18 px, com ícones desenhados à mão (AD-043, 5; AD-044) |
| menu: item ativo "Agenda" com fundo bronze escuro arredondado, ícone e rótulo em ouro | same | |
| menu: cartão "DISPONIBILIDADE" (fundo grafite mais claro, cantos arredondados) abaixo dos itens, título em ouro maiúsculo espaçado | same | nota: título em 18 px, mais largo que na captura |
| menu: linhas do cartão, cada uma numa linha só: "Seg a sex · 08:00 às 18:00", "Intervalo 12:00 às 13:30", "Antecedência mínima 12 h", "Reagendar até 24 h antes" | same | rodada 2: cada regra segue em duas linhas ("Seg a sex ·" / "08:00 às 18:00", "Intervalo" / "12:00 às 13:30", "Antecedência mínima" / "12 h", "Reagendar até" / "24 h antes"), 8 linhas em 18 px, exatamente o que AD-047 aprova ("18 px, cada regra em duas linhas"; usuário: "18 px e singular") |
| menu: link "Editar regras →" em ouro no fim do cartão | same | nota: alinhado à esquerda do texto (x 32) em vez de recuado (x 52) |
| menu: cartão "Sincronizado com Google Agenda" | same | ausente, aprovado (AD-045) |
| menu: nome da usuária e "Sair" embaixo | same | não está na captura 12; vem do desenho da captura 11 (AD-043, 5) |
| topo: título à esquerda em Cinzel maiúsculo | same | "AGENDA" em vez de "13 A 17 DE OUTUBRO": o título da semana sai com a grade (AD-045); Cinzel maiúsculo, sem negrito |
| topo: setas "‹" e "›" ao lado do título | same | ausentes, aprovado (AD-045) |
| topo: alternador "DIA / SEMANA / MÊS" | same | ausente, aprovado (AD-045) |
| topo: botão "BLOQUEAR HORÁRIO" em pílula clara com contorno, texto grafite maiúsculo | same | no canto direito, onde ficava "+ AGENDAMENTO" |
| topo: botão "+ AGENDAMENTO" em pílula ouro | same | ausente, aprovado (AD-045) |
| área principal: grade da semana em cartão branco (colunas SEG a SEX, horas 08:00 a 17:00, faixa hachurada do almoço, blocos de atendimento) | same | lista em cartão branco com filtros "PERÍODO" ("De hoje em diante") e "STATUS" ("Todos") e botão "FILTRAR" acima; três linhas (Maria Aparecida, Pedro Lima, Helena Costa) com dia e hora, nome em Cormorant, tipo · modalidade, "Origem: agendar" e status em bronze à direita (AD-045, AD-046) |
| área principal: atendimento selecionado marcado (bloco de Maria com contorno ouro e marcador na linha) | same | linha de Maria com barra bronze à esquerda e fundo realçado |
| legenda (Avaliação, Adaptação / retorno, Teleconsulta, Bloqueado) e "Dados de exemplo." | same | ausentes, aprovado (AD-045) |
| painel: cartão grafite com cantos arredondados à direita, topo alinhado ao topo da grade | same | nota: o topo do painel fica em y 130, à altura dos filtros, e a lista começa em y 243; a captura alinha painel e grade em y 100 |
| painel: rótulo "ATENDIMENTO SELECIONADO" em ouro maiúsculo espaçado | same | |
| painel: nome em serifa grande off-white ("Maria A.") | same | "Maria Aparecida" (nome completo, como pede AL-01 AC 7; a captura usa nomes de exemplo abreviados) |
| painel: "Avaliação auditiva · Presencial" em cinza claro | same | |
| painel: fio separador, linhas "Quando" / "Ter 14/10 · 10:00", "WhatsApp" / "(67) 9 ····-····", "Status" / "Confirmado" em ouro, rótulo à esquerda e valor à direita | same | "Ter 22/12 · 10:00" (data do dia da visita); WhatsApp mascarado igual |
| painel: fio separador, rótulo "ALTERAR STATUS" | same | |
| painel: select escuro de largura total mostrando o status atual, "Confirmado" | same | rodada 2: o select mostra "Confirmado", o status atual (opção sem valor; a outra opção é "Cancelado"), sem nada destrutivo escolhido de antemão; nota: o select tem ~157 px e não a largura do painel, porque o botão fica ao lado (AD-046) |
| painel: botão "Salvar status" ao lado do select (AD-046) | same | rodada 2: em 1440 px o botão "SALVAR STATUS" (pílula com contorno) fica ao lado do select, na mesma linha (select em x 1021 a 1178, botão em x 1190 a 1373, ambos em y ~501 a 553). Nota para o usuário decidir: a mudança de largura do painel aparece em relação à captura; o painel tem 400 px (x 997 a 1397) contra uns 343 px na captura (x 1057 a 1400), então começa uns 60 px mais à esquerda e a lista fica mais estreita que a grade da captura |
| painel: botões "WHATSAPP" (pílula ouro) e "REAGENDAR" (pílula com contorno) na mesma linha | same | só "WHATSAPP", numa linha própria abaixo de "Salvar status"; "Reagendar" ausente, aprovado (AD-045) |
| painel: frase "Sem dados clínicos no sistema. Lembrete por e-mail enviado 24 h antes." em letra pequena | same | nota: em 18 px, quebra em 3 linhas |
| render: nada sobreposto, cortado ou fora da janela | same | página de 1440 × 1000, sem rolagem; texto de leitura em 18 px; Cinzel só em maiúsculas, sem negrito; nenhum texto ouro sobre off-white (status da lista em bronze) |
