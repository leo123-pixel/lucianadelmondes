# E5 Agendamento público screens

**Verifier**: independent sub-agent (author != verifier)
**Round**: 1

Fotos tiradas por este sub-agente no app em `http://localhost:3100`, Chromium via Playwright, janela de 1440 px de largura (altura da captura, escala 1x), página inteira, depois de `networkidle` e `document.fonts.ready`. Os estados foram abertos como diz a linha `**Walked:**`: `/agendar` e `/lp/avaliacao-auditiva`, sem clique.

| Screen | Compared with | Verdict | Finding |
| --- | --- | --- | --- |
| `captures/agendar.running.png` | `captures/agendar.png` | diverges | 1 row differs |
| `captures/landing.running.png` | `captures/landing.png` | diverges | 6 rows differ |

### `captures/agendar.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| página: cabeçalho, herói em duas colunas (texto à esquerda, cartão à direita), rodapé; sem menu | same | |
| cabeçalho: logo à esquerda | same | logotipo textual "PLENITUDE / CENTRO AUDITIVO" (aprovado, AD-019); nota: logo em x=100 e não em x=130 |
| cabeçalho: "Prefere conversar? (67) 99127-2015" à direita | same | nota: termina em x=1340 e não em x=1310 |
| cabeçalho: linha fina sob o cabeçalho | same | nota: a linha sai cinza, na captura puxa para o bronze |
| sobretítulo "AGENDAMENTO ONLINE" em versal espaçado | same | |
| título "Escolha o melhor momento para você" em 4 linhas | same | maiúsculas cheias (aprovado, AD-020), mesmas 4 quebras |
| parágrafo "Leva menos de dois minutos. Você recebe a confirmação por e-mail e pode reagendar ou cancelar pelo link, sem precisar ligar." em 3 linhas | same | |
| lista de passos: 5 itens numerados em círculo, em coluna, "Atendimento", "Modalidade", "Dia e horário", "Seus dados", "Confirmação" | same | |
| lista de passos: passo 1 com círculo cheio em ouro, demais só com contorno | same | |
| cartão: caixa de cantos arredondados com borda bronze e sombra, à direita | same | nota: cartão mais alto (152 a 886 contra 148 a 815) porque as opções são mais altas |
| cartão: barra de progresso no topo, trecho ouro à esquerda sobre linha cinza | same | |
| cartão: título "Qual atendimento?" | same | maiúsculas cheias (aprovado, AD-020) |
| opções: 4 caixas empilhadas, cada uma com nome em serifa, descrição abaixo e duração em ouro à direita | same | nota: descrição em corpo maior e nome em peso mais leve que na captura; caixas mais altas |
| opção 1: "Avaliação auditiva", "Conversa, exames e resultado explicado", "40 min" | same | |
| opção 2: "Adaptação de aparelho", "Seleção, ajuste e orientação de uso", "60 min" | same | |
| opção 3: "Retorno e acompanhamento", "Para quem já é paciente", "30 min" | same | |
| opção 4: "Tampão sob medida", "Natação, EPI ou pós-cirúrgico", "30 min" | same | |
| marca de estado: "Avaliação auditiva" selecionada (borda ouro, fundo mais claro) | differs | nenhuma opção selecionada; as 4 caixas têm a mesma borda cinza e o mesmo fundo (os 4 controles com `aria-checked="false"`) |
| botão "CONTINUAR" em pílula ouro, alinhado à direita sob as opções | same | |
| rodapé: linha divisória e "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga · Política de privacidade" centralizada | same | |
| botão flutuante de WhatsApp | same | presente no canto inferior direito (aprovado, AD-024) |
| render: nada sobreposto, cortado ou com rolagem lateral (largura do documento 1440 px) | same | |

### `captures/landing.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| página: cabeçalho, herói escuro em duas colunas, seção clara com 4 cartões, seção escura de fechamento, rodapé | same | nota: a página tem 2143 px e não 1877, porque o herói cresce com o cartão (ver abaixo) |
| cabeçalho: logo à esquerda | same | logotipo textual (aprovado, AD-019) |
| cabeçalho: "(67) 99127-2015" à direita | same | |
| herói, coluna esquerda: sobretítulo "PLENITUDE CENTRO AUDITIVO · CAMPO GRANDE, MS" | same | |
| herói: título "Escuta, mas" em branco e "não entende?" em ouro, em 2 linhas | same | maiúsculas cheias (aprovado, AD-020) |
| herói: parágrafo "Pedir para repetir não é falta de atenção. Costuma ser audição. Em cerca de 40 minutos, você sai sabendo o que está acontecendo." | same | |
| herói: lista com traço ouro, "24 anos de experiência em audiologia", "Representante oficial Beltone", "Resultado explicado sem jargão", "Reagende sozinho, pelo link do e-mail" | same | |
| herói: coluna esquerda centrada na altura ao lado do cartão | same | nota: como o cartão vai de 167 a 1190 (na captura de 167 a 792), o texto desce para 425 a 935 e o herói fica cerca de 400 px mais alto |
| herói: arco fino ouro saindo da borda direita atrás do cartão | same | |
| cartão: caixa arredondada com borda bronze e sombra, à direita | same | |
| cartão: "Escolha um horário" à esquerda e "AVALIAÇÃO · 40 MIN" à direita, na mesma linha | same | |
| cartão: 4 botões de dia numa linha, com dia da semana abreviado e número | same | TER 15, QUA 16, QUI 17, SEX 18 (datas seguem o dia da foto) |
| cartão: primeiro dia selecionado (borda ouro, número em ouro, fundo mais quente) | same | |
| cartão: horários em botões numa grade de 3 colunas | same | 15 horários em 5 linhas de 3 (horários livres seguem o dia da foto) |
| marca de estado: um horário selecionado ("10:00" com fundo ouro cheio) | differs | nenhum horário selecionado; todos os botões de horário com contorno e `aria-pressed`/`aria-checked` falso |
| cartão: link "VER OUTROS DIAS →" sob os horários | differs | a captura não tem este controle; o produto o mostra em ouro com seta (pedido por Q38 e pelo AC 4 da landing, mas não listado em `## Differences from the source`) |
| cartão: campo "NOME" com rótulo em versal e placeholder "Como prefere ser chamado" | same | |
| cartão: campo "WHATSAPP" com placeholder "(67) 9 0000-0000" | same | |
| cartão: campo "E-MAIL" | differs | a captura não tem este campo; o produto o mostra sob o WhatsApp, sem placeholder (pedido por Q37 e pelo AC 3 da landing, mas não listado em `## Differences from the source`) |
| cartão: caixa de aceite "Li e aceito a Política de privacidade" | differs | a captura não tem caixa de aceite; o produto a mostra acima do botão, com o link sublinhado em ouro (Q37, não listado em `## Differences from the source`) |
| cartão: botão "CONFIRMAR AGENDAMENTO" em pílula ouro na largura do cartão | same | |
| cartão: frase sob o botão "Ao confirmar, você concorda com a Política de privacidade. Seus dados são usados apenas para o agendamento." | differs | a frase não aparece; nada sob o botão (substituída pela caixa de aceite, Q37, não listado em `## Differences from the source`) |
| seção clara: 4 cartões numa linha, "I Conversa / Sua história orienta o cuidado.", "II Exames / Audiometria e complementares, em cabine.", "III Resultado / Explicado na hora, em palavras simples.", "IV Próximos passos / Decididos juntos, sem pressa." | same | títulos em maiúsculas cheias (aprovado, AD-020) |
| seção clara: quarto cartão escuro, três primeiros brancos com borda | same | |
| seção escura: aspas ouro, depoimento em itálico "[Depoimento autorizado por escrito de paciente]" e linha "[PRIMEIRO NOME] · [CIDADE]" | differs | aspas, depoimento e assinatura não aparecem; a seção só tem o botão (o CLAUDE.md só admite depoimento com autorização registrada, mas a ausência não está listada em `## Differences from the source`) |
| seção escura: botão "AGENDAR MINHA AVALIAÇÃO" em pílula ouro centralizado | same | |
| rodapé: linha divisória e "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga · Política de privacidade" centralizada | same | |
| botão flutuante de WhatsApp | same | presente (aprovado, AD-024) |
| render: nada sobreposto, cortado ou com rolagem lateral (largura do documento 1440 px) | same | o campo honeypot não aparece na foto |
