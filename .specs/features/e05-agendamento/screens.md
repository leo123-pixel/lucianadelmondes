# E5 Agendamento público screens

**Verifier**: independent sub-agent (author != verifier)
**Round**: 2

Rodada 1: fotos tiradas por um sub-agente no app em `http://localhost:3100`, Chromium via Playwright, janela de 1440 px de largura (altura da captura, escala 1x), página inteira, depois de `networkidle` e `document.fonts.ready`, abrindo `/agendar` e `/lp/avaliacao-auditiva` sem clique.

Rodada 2: outro sub-agente refez as duas fotos (as duas telas tinham linha `differs`) no mesmo app, Chromium via Playwright, escala 1x, depois de `networkidle` e `document.fonts.ready`. `agendar`: janela 1440 x 1200, página inteira (a página cabe na janela), aberto em `/agendar?tipo=avaliacao-auditiva`, sem clique. `landing`: refeita a pedido do gate numa janela 1440 x 1877 sem página inteira, só o que cabe na janela (foto de 1440 x 1877), aberto em `/lp/avaliacao-auditiva` com um clique no primeiro horário do primeiro dia ("08:00" de TER 15). Só as linhas `differs` da rodada 1 foram reabertas, julgadas com o `## Differences from the source` atual; as linhas `same` ficaram como estavam.

Nota da rodada 2 sobre `landing`: a página tem 2143 px e a janela 1877 px. Na foto da janela, o botão "AGENDAR MINHA AVALIAÇÃO" (1860 a 1914 px) sai cortado na borda de baixo e o rodapé ("Plenitude Centro Auditivo · CNPJ ...") fica inteiro fora da janela, o que verify-screens.md conta como `render` (scrolled off the window). As linhas que nomeiam esses elementos (seção escura: botão; rodapé; render) e o arranjo da página foram `same` na rodada 1 e, pela regra da segunda rodada, ficaram como estavam, então não entram no veredito. A causa é o herói cerca de 400 px mais alto que na captura (ver a linha do herói).

| Screen | Compared with | Verdict | Finding |
| --- | --- | --- | --- |
| `captures/agendar.running.png` | `captures/agendar.png` | matches | rodada 2: a linha reaberta passou a `same` |
| `captures/landing.running.png` | `captures/landing.png` | matches | rodada 2: as 6 linhas reabertas passaram a `same`; a foto na janela corta o botão do fechamento e deixa o rodapé fora da janela, em linhas `same` da rodada 1 que não foram reabertas (ver nota abaixo) |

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
| marca de estado: "Avaliação auditiva" selecionada (borda ouro, fundo mais claro) | same | rodada 2: primeira caixa com borda ouro e fundo mais claro que as outras, rádio `avaliacao-auditiva` marcado; nota: o fundo da escolhida sai cinza neutro (42,42,41), na captura puxa para o ouro (56,51,38) |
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
| marca de estado: um horário selecionado ("10:00" com fundo ouro cheio) | same | rodada 2: "08:00" (primeiro horário do primeiro dia) com fundo ouro cheio depois do clique, demais com contorno; nota: a captura marca "10:00", o segundo dos três horários livres dela (os horários seguem o dia da foto) |
| cartão: link "VER OUTROS DIAS →" sob os horários | same | rodada 2: em ouro com seta sob os horários, dentro da janela; listado em `## Differences from the source` (Q38, AD-033) |
| cartão: campo "NOME" com rótulo em versal e placeholder "Como prefere ser chamado" | same | |
| cartão: campo "WHATSAPP" com placeholder "(67) 9 0000-0000" | same | |
| cartão: campo "E-MAIL" | same | rodada 2: sob o WhatsApp, sem placeholder; listado em `## Differences from the source` (Q37, AD-033) |
| cartão: caixa de aceite "Li e aceito a Política de privacidade" | same | rodada 2: acima do botão, link sublinhado em ouro; listado em `## Differences from the source` (Q37, AD-033) |
| cartão: botão "CONFIRMAR AGENDAMENTO" em pílula ouro na largura do cartão | same | |
| cartão: frase sob o botão "Ao confirmar, você concorda com a Política de privacidade. Seus dados são usados apenas para o agendamento." | same | rodada 2: a frase não aparece, nada sob o botão; a ausência está listada em `## Differences from the source` (Q37, AD-033) |
| seção clara: 4 cartões numa linha, "I Conversa / Sua história orienta o cuidado.", "II Exames / Audiometria e complementares, em cabine.", "III Resultado / Explicado na hora, em palavras simples.", "IV Próximos passos / Decididos juntos, sem pressa." | same | títulos em maiúsculas cheias (aprovado, AD-020) |
| seção clara: quarto cartão escuro, três primeiros brancos com borda | same | |
| seção escura: aspas ouro, depoimento em itálico "[Depoimento autorizado por escrito de paciente]" e linha "[PRIMEIRO NOME] · [CIDADE]" | same | rodada 2: aspas, depoimento e assinatura não aparecem no trecho da seção que cabe na janela (de 1740 px até a borda), sem depoimento autorizado no banco; a ausência está listada em `## Differences from the source` (AD-024) |
| seção escura: botão "AGENDAR MINHA AVALIAÇÃO" em pílula ouro centralizado | same | |
| rodapé: linha divisória e "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga · Política de privacidade" centralizada | same | |
| botão flutuante de WhatsApp | same | presente (aprovado, AD-024) |
| render: nada sobreposto, cortado ou com rolagem lateral (largura do documento 1440 px) | same | o campo honeypot não aparece na foto |
