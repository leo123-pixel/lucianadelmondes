# E8 Agenda do painel screens

**Verifier**: independent sub-agent (author != verifier)
**Round**: 1

Round 1: foto tirada pelo verificador em HEAD 994d516, com `pnpm build` e `pnpm start --port 3300`, Supabase local, Chromium do Playwright numa janela de 1440 × 1000 com `deviceScaleFactor` 1 (o tamanho da captura, sem redimensionar), screenshot da janela. Conta de admin criada pelo service role como `criarConta` de `e2e/admin.ts` e apagada ao fim (nenhum perfil sobrou). Caminho do `**Walked:**`: entrar em `/admin/login`, abrir `/admin/agenda` e clicar em Maria Aparecida, o que leva a `/admin/agenda?id=<Maria>`. A página coube na janela (1440 × 1000, sem rolagem). A foto do verificador foi guardada fora do repositório; o `captures/admin-agenda.running.png` commitado é a foto do autor, em outro estado (lista com dados de e2e e outra "Maria" selecionada), e não foi julgado. Aplicadas as diferenças de `## Differences from the source` (AD-043, AD-044, AD-045, AD-046) e o que o `**Settled mid-build:**` diz do cartão "Disponibilidade" no menu.

| Screen | Compared with | Verdict | Finding |
| --- | --- | --- | --- |
| `captures/admin-agenda.running.png` (retomada pelo verificador) | `captures/admin-agenda.png` | diverges | 3 rows differ |

### `captures/admin-agenda.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| layout: menu grafite à esquerda (~249 px), área off-white com o conteúdo, painel escuro à direita da área principal | same | |
| menu: logo no topo à esquerda com "PAINEL" em Cinzel maiúsculo ao lado | same | logo oficial de 44 px (AD-044); "PAINEL" começa em x 161 em vez de 78, porque a logo oficial é mais larga que a caixa da captura |
| menu: itens com ícone de traço fino e rótulo em Jost (Início, Agenda, Blog, Vitrine, Leads, Pacientes, Configurações) | same | só Agenda, Vitrine e Leads, em 18 px, com ícones desenhados à mão (AD-043, 5; AD-044) |
| menu: item ativo "Agenda" com fundo bronze escuro arredondado, ícone e rótulo em ouro | same | |
| menu: cartão "DISPONIBILIDADE" (fundo grafite mais claro, cantos arredondados) abaixo dos itens, título em ouro maiúsculo espaçado | same | nota: título em 18 px, mais largo que na captura |
| menu: linhas do cartão, cada uma numa linha só: "Seg a sex · 08:00 às 18:00", "Intervalo 12:00 às 13:30", "Antecedência mínima 12 h", "Reagendar até 24 h antes" | differs | cada linha quebra em duas ("Seg a sex ·" / "08:00 às 18:00", "Intervalo" / "12:00 às 13:30", "Antecedência mínima" / "12 h", "Reagendar até" / "24 h antes"): o texto de 18 px não cabe nos ~185 px do cartão, que fica com 8 linhas em vez de 4 |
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
| painel: select escuro de largura total mostrando o status atual, "Confirmado" | differs | o select mostra "Cancelado" já escolhido: a lista só tem as mudanças válidas e, antes do início, a única para confirmado é "Cancelado"; um clique em "Salvar status" cancela sem outra escolha |
| painel: botão "Salvar status" ao lado do select (AD-046) | differs | o botão "SALVAR STATUS" (pílula com contorno) fica abaixo do select, numa linha própria, e não ao lado dele |
| painel: botões "WHATSAPP" (pílula ouro) e "REAGENDAR" (pílula com contorno) na mesma linha | same | só "WHATSAPP", numa linha própria abaixo de "Salvar status"; "Reagendar" ausente, aprovado (AD-045) |
| painel: frase "Sem dados clínicos no sistema. Lembrete por e-mail enviado 24 h antes." em letra pequena | same | nota: em 18 px, quebra em 3 linhas |
| render: nada sobreposto, cortado ou fora da janela | same | página de 1440 × 1000, sem rolagem; texto de leitura em 18 px; Cinzel só em maiúsculas, sem negrito; nenhum texto ouro sobre off-white (status da lista em bronze) |
