# Guia do painel

Este guia é para a equipe da Plenitude Centro Auditivo. Nele, explicamos como entrar no painel, ver a agenda e cuidar dos horários. O painel funciona no computador e no celular. Os nomes entre aspas são os textos que aparecem na tela.

No computador, o menu lateral traz "Agenda", "Vitrine" e "Leads". No celular, tocamos em "Menu" para abrir e em "Fechar" para fechar.

## Entrar

Endereço: `/admin/login`.

1. Na tela "Entrar no painel", preenchemos "E-mail" e "Senha".
2. Tocamos em "Entrar". O painel abre na agenda.

Se o e-mail ou a senha estiverem errados, a tela avisa sem dizer qual dos dois errou. Depois de 5 tentativas erradas em 15 minutos, o login fica bloqueado por 15 minutos.

A primeira senha de cada pessoa da equipe é criada pelo link do convite que chega por e-mail, na tela "Criar nova senha", como na recuperação abaixo.

## Recuperar a senha

Endereço: `/admin/recuperar-senha`.

1. Na tela de login, tocamos em "Esqueci minha senha".
2. Preenchemos o "E-mail" e tocamos em "Enviar link". A resposta é a mesma, exista a conta ou não, para ninguém descobrir quais e-mails têm acesso.
3. O e-mail traz um link que vale por 1 hora e pode ser usado uma vez. Ele abre a tela "Criar nova senha" (`/admin/redefinir-senha`).
4. Preenchemos "Nova senha" e "Repita a nova senha", com pelo menos 10 caracteres, e tocamos em "Salvar nova senha".

Se o link venceu ou já foi usado, pedimos um novo. Para desistir, "Voltar para o login".

## Sair

No menu, abaixo do nome da pessoa, tocamos em "Sair". O painel fecha e volta para a tela de login. Em computador compartilhado, saímos sempre ao terminar.

## Sessão

A sessão dura até 12 horas depois de entrar e acaba antes se o painel ficar 2 horas sem uso. Quando ela expira, a próxima ação leva de volta à tela de login, com o aviso de que a sessão expirou. O que estava sendo salvo nesse momento não é gravado. Depois de entrar de novo, o painel volta para a página em que estávamos, e refazemos o que faltou.

## Lista de agendamentos

Endereço: `/admin/agenda`, no item "Agenda" do menu.

A lista mostra os agendamentos com o dia e a hora no horário de Campo Grande. Para escolher o que aparece:

- "Período": "De hoje em diante", "Hoje", "Próximos 7 dias", "Próximos 30 dias" ou "Passados".
- "Status": "Todos" ou um status só.
- Tocamos em "Filtrar".

A lista mostra 50 agendamentos por vez; "Anteriores" e "Próximos" trocam de página.

Ao tocar num agendamento, abre ao lado o quadro "Atendimento selecionado", com o nome, o tipo, a modalidade, "Quando", "WhatsApp" e "Status". O WhatsApp aparece mascarado, só com o DDD e o primeiro dígito. O botão "WhatsApp" abre a conversa com o paciente em outra aba. No celular, o quadro ocupa a tela, e "Voltar para a lista" volta para a lista.

O sistema não guarda dados clínicos. Na véspera do atendimento, às 10 h de Campo Grande, o paciente com agendamento confirmado recebe um lembrete por e-mail.

## Mudar o status

No quadro "Atendimento selecionado":

1. Em "Alterar status", escolhemos o novo status.
2. Tocamos em "Salvar status".

As mudanças possíveis:

- Pendente pode virar Confirmado ou Cancelado.
- Confirmado pode virar Realizado, Faltou ou Cancelado.
- Realizado e Faltou só aparecem depois do início do horário, e um pode virar o outro.
- Cancelado não muda mais.

Para cancelar, o painel pede confirmação: "Cancelar atendimento" cancela e avisa o paciente por e-mail; "Voltar" desiste. Se outra pessoa mudou o mesmo agendamento enquanto a tela estava aberta, o painel avisa e mostra o status atual.

## Regras de disponibilidade

Endereço: `/admin/agenda/disponibilidade`. Chegamos pelo quadro "Disponibilidade" da agenda, em "Editar regras".

Para cada dia da semana:

- Cada faixa de atendimento tem "Início" e "Fim".
- "Adicionar faixa" cria outra faixa no mesmo dia; "Remover" apaga uma faixa.
- O dia sem nenhuma faixa aparece como "Fechado".

Abaixo dos dias:

- "Antecedência mínima (horas)": quanto tempo antes o paciente ainda pode agendar pelo site.
- "Reagendar até (horas antes)": até quando o paciente pode reagendar ou cancelar pelo link do e-mail.
- "Intervalo entre horários": de quantos em quantos minutos os horários começam.

Tocamos em "Salvar disponibilidade". As regras novas valem para os próximos agendamentos. Os agendamentos que já existem e ficaram fora do novo horário continuam marcados; o painel avisa quantos são, e "Ver na lista" leva à agenda para tratarmos cada um com o paciente.

## Bloqueios

Endereço: `/admin/agenda/bloqueios`. Chegamos pela agenda, em "Bloquear horário".

Um bloqueio tira horários do site, para folgas, feriados ou compromissos.

1. Em "Novo bloqueio", escolhemos o "Tipo de bloqueio":
   - "Dia inteiro": preenchemos "Data inicial" e "Data final" (para um dia só, a mesma data nas duas).
   - "Algumas horas": preenchemos "Data", "Início" e "Fim".
2. "Motivo (opcional)" fica só para a equipe; o paciente não vê.
3. Tocamos em "Salvar bloqueio".

Se já houver agendamentos no período, o painel salva o bloqueio e lista esses agendamentos: eles continuam marcados, e falamos com cada paciente.

Em "Próximos bloqueios" ficam os bloqueios que ainda não terminaram. Para apagar um, tocamos em "Apagar" e confirmamos em "Apagar bloqueio"; "Voltar" desiste.

## O que ainda não está no painel

A vitrine, os leads e o blog ainda não estão no painel; ficam para a Etapa 2. Os itens "Vitrine" (`/admin/vitrine`) e "Leads" (`/admin/leads`) do menu abrem páginas só com o título.

Os leads, os pedidos de informação sobre aparelhos feitos no site, chegam por e-mail à clínica, no endereço de avisos cadastrado nas configurações.
