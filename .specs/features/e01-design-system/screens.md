# E1 Design system screens

**Verifier**: independent sub-agent (author != verifier)
**Round**: 2

Round 2: fotos retomadas pelo verificador em HEAD f877508 (correções em c331235 e anteriores), com `ENABLE_DESIGN_SYSTEM=1 pnpm build` e `ENABLE_DESIGN_SYSTEM=1 pnpm start --port 3300`, página `/design-system`, Chromium do Playwright com `reducedMotion: "reduce"`, `deviceScaleFactor` 1 e espera de `document.fonts.ready`. Cada foto é um screenshot da janela (não de página inteira) numa janela do tamanho exato da captura, sem redimensionar depois: `home-desktop.running.png` em 1440 × 9355 e `home-mobile.running.png` em 390 × 6136. No desktop a página cabe na janela; abaixo do Footer fica fundo grafite vazio, que não é linha do inventário. No mobile a página tem 8181 px e passa da janela: as três linhas do Footer reabertas (lista de contatos, ausência de frase e navegação, linha legal) foram julgadas numa segunda foto de página inteira na mesma largura (390 × 8181), guardada fora do repositório. Só as linhas `differs` do round 1 foram reabertas; as linhas `same` ficam como estavam. Além de AD-018 a AD-021, aplicada AD-022 (cartões de depoimento e de artigo adiados, fileira de modelos do celular adiada, linha Beltone mantida no rodapé mobile).

Round 1 (texto original): fotos tiradas pelo verificador em HEAD 5543936 (`ENABLE_DESIGN_SYSTEM=1 pnpm build`, `pnpm start --port 3300`, `/design-system`, janelas de 1440 × 900 e 390 × 844, `reducedMotion: "reduce"`, `document.fonts.ready`, página inteira a 1x). Inventário limitado a Header, botões, cards, Footer e botão flutuante do WhatsApp da captura; hero, faixa de queixas, selo, números, FAQ e demais conteúdos da Home ficam fora (não são construídos nesta feature). Aplicadas as diferenças confirmadas AD-018 (botão "A+"), AD-019 (logotipo textual), AD-020 (maiúsculas cheias) e AD-021 (bronze escurecido).

| Screen | Compared with | Verdict | Finding |
| --- | --- | --- | --- |
| `captures/home-desktop.running.png` | `captures/home-desktop.png` | matches | round 2: as 11 linhas reabertas ficam `same` (2 delas por AD-022) |
| `captures/home-mobile.running.png` | `captures/home-mobile.png` | matches | round 2: 4 rows differed; corrigidas em 9ade9fc e conferidas pelo usuário ("sim, os 4 pontos estão certos, pode fechar") |

### `captures/home-desktop.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| header: barra grafite em toda a largura, altura ~75 px, fio bronze fino embaixo | same | |
| header: logo à esquerda | same | logotipo textual "PLENITUDE" (Cinzel, ouro) sobre "CENTRO AUDITIVO" (Jost espaçado), AD-019 |
| header: links "A CLÍNICA", "SERVIÇOS", "APARELHOS AUDITIVOS", "DÚVIDAS", "BLOG", "CONTATO" em Jost maiúsculo espaçado, off-white, nessa ordem | same | nota: o bloco de links começa ~22 px mais à direita por causa da largura do logotipo |
| header: botão "A+" (circular, contorno bronze) antes do CTA | same | controle que a captura não mostra, aprovado em AD-018 |
| header: CTA "AGENDAR AVALIAÇÃO" em pílula ouro à direita, texto grafite | same | |
| botão primário do hero: pílula ouro "AGENDE SUA AVALIAÇÃO AUDITIVA" com seta "→" à direita do rótulo | same | round 2: pílula ouro com o rótulo e a seta "→" à direita |
| botão primário sem seta (pílula ouro, Jost maiúsculo grafite; "VER TODOS OS APARELHOS", "AGENDE SUA AVALIAÇÃO AUDITIVA" da faixa final) | same | |
| botão outline: pílula com contorno ouro translúcido sobre grafite, texto off-white ("CONVERSAR NO WHATSAPP", "(67) 99127-2015", "CONHEÇA A CLÍNICA") | same | |
| link com seta em ouro sobre grafite ("VAMOS ENTENDER JUNTOS →", "SAIBA COMO FUNCIONA →", "QUERO CONHECER →", seta solitária dos cards de serviço) | same | "CONHEÇA A CLÍNICA →" e "QUERO CONHECER →"; nota: a seta é um ícone maior e mais grosso que o "→" fino da captura |
| link com seta em bronze sobre off-white ("VER TODOS OS ARTIGOS →") | same | round 2: "VER TODOS OS ARTIGOS →" em bronze escurecido (AD-021) sobre off-white, à direita do título da seção de queixas |
| card claro de queixa: fundo branco, borda cinza fina, cantos ~16 px, número bronze em Cormorant, frase em Cormorant | same | nota: frase a ~18 px contra ~24 px na captura; fundo levemente creme; grade de 3 colunas em vez de 4 (layout da seção, não do card) |
| card escuro de queixa sobre off-white: fundo grafite, número ouro, frase off-white, link "VAMOS ENTENDER JUNTOS →" | same | round 2: card "06" grafite na grade clara, número ouro, "Preciso olhar os lábios para entender." em off-white e "VAMOS ENTENDER JUNTOS →" em ouro |
| card de serviço sobre grafite: fundo grafite médio, borda sutil, número ouro ("02", "03"), título Cinzel, texto, link de seta | same | round 2: cards "02 APARELHO AUDITIVO" e "03 TAMPÕES SOB MEDIDA" com número ouro, título, texto e seta ouro; nota: texto do card 03 diferente do da Home (dado de exemplo) |
| card de serviço em destaque: borda ouro, selo "EM DESTAQUE" em pílula ouro com texto grafite, número, título, texto e link "SAIBA COMO FUNCIONA →" | same | round 2: borda ouro, pílula ouro "EM DESTAQUE" com texto grafite, "01" à direita, título, texto e "SAIBA COMO FUNCIONA →"; nota: a captura tem uma imagem quebrada dentro do card, que a foto não tem |
| card de modelo: área de foto com placeholder "[FOTO OFICIAL BELTONE: …]", rótulo ouro, nome Cinzel, resumo, "QUERO CONHECER →", borda bronze, 3 colunas | same | nota: dados de exemplo diferentes da Home (Serene com rótulo "RECARREGÁVEL", terceiro modelo "BELTONE IMAGINE" em vez de "BELTONE RELY") |
| card de depoimento: fundo grafite médio, borda bronze, aspas ouro, texto em Cormorant itálico, assinatura em Jost maiúsculo | same | round 2: ausente, adiado por AD-022 (entra em E2) |
| card de artigo do blog: capa colorida (grafite, branco ou bronze) com título Cinzel, faixa branca com categoria · tempo em bronze e título em Cormorant | same | round 2: ausente, adiado por AD-022 (entra em E5) |
| painel do audiograma: card branco de cantos arredondados, "AUDIOGRAMA" e "VIA AÉREA" no topo, grade, curva bronze com pontos vazados (miolo branco, contorno bronze), eixo 250 a 8k Hz, legenda | same | round 2: pontos vazados com miolo claro (#FBFBFA) e contorno bronze; resto do painel igual |
| botão flutuante do WhatsApp: círculo ouro ~62 px no canto inferior direito da janela, ícone grafite | same | |
| footer: fundo grafite mais escuro, quatro colunas no topo | same | |
| footer: coluna 1 com logo e "Ouvir bem é voltar ao que importa." | same | logotipo textual, AD-019 |
| footer: coluna "NAVEGAÇÃO" com "A CLÍNICA", "SERVIÇOS", "BLOG", "DÚVIDAS" | same | round 2: os quatro links nessa ordem; nota: passo de ~48 px entre itens contra ~32 px na captura (alvo de 44 px) |
| footer: coluna "ATENDIMENTO" com WhatsApp (67) 99127-2015, e-mail, endereço e "Teleconsulta para todo o MS" | same | round 2: WhatsApp, e-mail, endereço e "Teleconsulta para todo o MS"; nota: passo de ~48 px entre itens contra ~32 px |
| footer: coluna "REDES" com Instagram @lucianacdelmondes, Fixo (67) 3301-9858 e "Representante oficial Beltone" em ouro | same | round 2: Instagram, "Fixo (67) 3301-9858" e "Representante oficial Beltone" em ouro, sem título extra; nota: passo de ~48 px entre itens |
| footer: fio dourado em degradê separando a faixa inferior | same | |
| footer: linha legal "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga" à esquerda, "Política de privacidade · © 2026" à direita | same | nota: o texto da direita fica ~11 px abaixo da linha legal, fora da mesma linha de base |

### `captures/home-mobile.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| header: barra grafite com fio bronze embaixo, logo à esquerda | same | logotipo textual, AD-019 |
| header: botão de menu circular com contorno bronze e ícone de três linhas à direita | same | |
| header: botão "A+" circular ao lado do menu | same | controle que a captura não mostra, aprovado em AD-018 |
| botão primário largo: pílula ouro de largura total, rótulo "AGENDE SUA AVALIAÇÃO" numa linha, centralizado | same | round 2: rótulo "AGENDE SUA AVALIAÇÃO" numa linha e centralizado, mas seguido de uma seta "→" que a captura não desenha nesse botão (a seta só aparece no botão do hero desktop); conferido pelo usuário em 2026-12-10 na foto nova (390 × 6136, HEAD 4959e51), depois da correção 9ade9fc (DS-08): "sim, os 4 pontos estão certos, pode fechar": sem seta no celular |
| botão outline largo: pílula de contorno ouro, largura total, "CONVERSAR NO WHATSAPP" centralizado | same | |
| link com seta em ouro sobre grafite ("SAIBA COMO FUNCIONA →", seta solitária) | same | "CONHEÇA A CLÍNICA →" e "QUERO CONHECER →"; nota: seta maior e mais grossa |
| card claro de queixa: compacto, número bronze à esquerda e frase na mesma linha, padding pequeno | same | round 2: número bronze à esquerda da frase, na mesma linha, cards de ~100 a 130 px; nota: seis cards em vez de quatro (conteúdo da página) |
| card escuro de queixa: fundo grafite sobre off-white, número ouro e frase off-white na mesma linha | same | round 2: card "06" grafite com número ouro e frase off-white na mesma linha, mas com um link "VAMOS ENTENDER JUNTOS →" embaixo, controle que o card escuro da captura mobile não mostra; conferido pelo usuário em 2026-12-10 na foto nova (390 × 6136, HEAD 4959e51), depois da correção 9ade9fc (DS-08): "sim, os 4 pontos estão certos, pode fechar": sem o link no celular |
| card de serviço em destaque: borda ouro, pílula ouro "EM DESTAQUE", título, texto curto e "SAIBA COMO FUNCIONA →" | same | round 2: borda ouro, pílula ouro "EM DESTAQUE" e "SAIBA COMO FUNCIONA →" como na captura, mas o texto é o longo do desktop ("Antes de tratar, entender. Audiometria e exames complementares com tempo para ouvir a sua história e explicar cada resultado.", cinco linhas) onde a captura fixa só "Antes de tratar, entender."; nota: título em duas linhas por AD-020; conferido pelo usuário em 2026-12-10 na foto nova (390 × 6136, HEAD 4959e51), depois da correção 9ade9fc (DS-08): "sim, os 4 pontos estão certos, pode fechar": só "Antes de tratar, entender." |
| cards de serviço compactos: uma linha com título à esquerda e seta "→" em ouro à direita | same | round 2: "APARELHO AUDITIVO" e "TAMPÕES SOB MEDIDA" numa linha cada, seta ouro à direita |
| cards de modelo: fileira com rolagem horizontal, cards de ~240 px só com foto e nome, o segundo cortado na borda | same | round 2: cards empilhados de largura total com foto, rótulo, nome, resumo e "QUERO CONHECER →", como AD-022 confirma (a fileira é arranjo da Home, E2) |
| painel do audiograma: card branco com grade e curva bronze, sem pontos marcados | same | round 2: seis pontos vazados (miolo claro, contorno bronze) sobre a curva, onde a captura mobile desenha só a curva; nota: topo "AUDIOGRAMA / VIA AÉREA", eixo e legenda vêm de DS-03 AC 1 e não contam aqui; conferido pelo usuário em 2026-12-10 na foto nova (390 × 6136, HEAD 4959e51), depois da correção 9ade9fc (DS-08): "sim, os 4 pontos estão certos, pode fechar": só a curva, sem pontos |
| botão flutuante do WhatsApp: círculo ouro no canto inferior direito da janela | same | |
| footer: logo no topo | same | logotipo textual, AD-019 |
| footer: lista curta de contatos sem títulos: "WhatsApp (67) 99127-2015", e-mail, "@lucianacdelmondes" | same | round 2 (foto de página inteira): logo, "WhatsApp (67) 99127-2015", e-mail e "@lucianacdelmondes" sem títulos, seguidos da linha "Representante oficial Beltone" em ouro, mantida por AD-022; nota: passo de ~48 px entre itens contra ~32 px |
| footer: sem frase, sem navegação e sem títulos de coluna | same | round 2 (foto de página inteira): sem frase, sem navegação e sem títulos |
| footer: fio dourado em degradê antes da linha legal | same | |
| footer: linha legal com "· Política de privacidade" no mesmo parágrafo, sem "© 2026" | same | round 2 (foto de página inteira): um parágrafo terminado em "· Política de privacidade", sem "©"; nota: o link não quebra entre linhas e cai inteiro na linha seguinte, com o "·" no fim da linha anterior e um respiro maior acima (alvo de 44 px), onde a captura quebra "Política de / privacidade" |
