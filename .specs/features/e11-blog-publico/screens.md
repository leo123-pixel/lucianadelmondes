# E11 Blog público screens

**Verifier**: independent sub-agent (author != verifier)
**Round**: 1

Fotos refeitas em 2026-12-16 contra o servidor de produção em `http://localhost:3100`, Chromium do Playwright, janela do tamanho exato de cada captura (1440 × 2566 e 1440 × 3332), deviceScaleFactor 1, `prefers-reduced-motion: reduce`. Para a paginação da listagem, 8 artigos publicados de teste (`e2e-telas-1` a `e2e-telas-8`, "Tecnologia em aparelhos auditivos", datas de 2020) foram inseridos antes da foto e apagados depois; nenhum outro artigo `e2e-` aparece nas fotos.

| Screen | Compared with | Verdict | Finding |
| --- | --- | --- | --- |
| `captures/blog.running.png` | `captures/blog.png` | matches | 0 rows differ |
| `captures/artigo.running.png` | `captures/artigo.png` | diverges | 1 row differs |

### `captures/blog.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| header: logo à esquerda, menu "A clínica, Serviços, Aparelhos auditivos, Dúvidas, Blog, Contato" ao centro, botão dourado "Agendar avaliação" à direita, fio fino na base | same | logotipo textual (AD-019) e botão "A+" (AD-018), aprovados |
| header: "Blog" marcado em dourado com sublinhado | same | |
| eyebrow "BLOG" dourado acima do título | same | |
| título "Para entender a sua audição" em duas linhas, grande, à esquerda | same | maiúsculas cheias (AD-020); quebra "PARA ENTENDER / A SUA AUDIÇÃO" |
| subtítulo "Artigos curtos, com fontes, para você e para a sua família." | same | |
| campo de busca arredondado à direita, na linha do subtítulo, lupa e placeholder "Buscar: zumbido, aparelho, audiograma" cortado no fim | same | nota: placeholder em cinza mais escuro e corpo um pouco maior que o da captura |
| fileira de chips: "Todos" preenchido em grafite, os demais com contorno | same | 6 chips com "Tecnologia em aparelhos auditivos" em 3º (AD-014) |
| destaque: cartão escuro largo com cantos arredondados, metade esquerda com o gráfico (curva dourada descendente sobre linhas horizontais) e o selo "DESTAQUE" no canto | same | |
| destaque, metade direita: "PERDA AUDITIVA · 5 MIN DE LEITURA", título "5 sinais de que você não está ouvindo bem", resumo, link "LER ARTIGO →" dourado | same | |
| grade de 3 colunas e 2 linhas de cartões abaixo do destaque | same | |
| cartão: capa tipográfica sem foto (frase da capa centralizada) em branco, bronze ou grafite, na ordem branco, bronze, grafite / grafite, branco, bronze | same | nota: "ESCUTO, MAS NÃO ENTENDO" quebra em duas linhas, efeito das maiúsculas (AD-020) |
| cartão: linha "CATEGORIA · N MIN" dourada, título em serifa, resumo, fio entre capa e corpo nas capas brancas | same | "Exames" vira "Perda auditiva" e "Saúde no trabalho" vira "Saúde auditiva no trabalho" (dados do seed, Q50/AD-014) |
| paginação centralizada: "1" preenchido em grafite, "2" e "3" com contorno, círculos | same | |
| rodapé escuro com logo e a linha de identificação | same | rodapé completo de quatro colunas (AD-024, AD-025); a página fica com 2855 px e o fim do rodapé cai abaixo da janela de 2566 px, consequência do rodapé aprovado |
| botão flutuante do WhatsApp | same | ausente na captura, presente na foto (AD-036, RF-01) |

### `captures/artigo.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| header igual ao da listagem, "Blog" marcado | same | logotipo textual (AD-019) e "A+" (AD-018) |
| barra de leitura: fio dourado de 2 px ao longo da base do header, parcialmente cheio (até x ≈ 1118) | differs | nenhum fio dourado sob o header: a barra existe, mas é fixa no topo da janela (y 0 a 3, por cima do header) e, neste estado, está vazia (`scaleX(0)`); ao rolar, enche sobre a borda superior do header, não sob ele |
| faixa escura do cabeçalho do artigo com um fio vertical fino à direita do centro | same | |
| breadcrumb "BLOG / PERDA AUDITIVA" com a barra dourada | same | |
| título "5 sinais de que você não está ouvindo bem" em duas linhas, grande, branco | same | maiúsculas cheias (AD-020) |
| resumo em itálico claro, duas linhas | same | |
| fio horizontal sob o resumo | same | |
| autora: foto quadrada à esquerda, "Luciana Delmondes · Fonoaudióloga", "[data] · 5 min de leitura" | same | foto como marcador "[Foto Luciana Delmondes]" (spec, Autora e data); data real "28 de novembro de 2026" no lugar do marcador |
| folha branca do texto, cantos arredondados, sobrepondo a base da faixa escura, com sombra | same | |
| dois botões redondos à esquerda da folha, balão e elo, um sobre o outro | same | |
| parágrafo de abertura em corpo maior | same | nota: corpo um pouco menor e linha mais larga que na captura |
| intertítulos numerados 1 a 5 em dourado, cada um seguido do texto | same | maiúsculas cheias (AD-020) |
| figura: caixa cinza com borda e cantos arredondados, audiograma (curva bronze descendente sobre 5 linhas) e legenda "Fig. 01 · Audiograma ilustrativo · queda nas frequências agudas" | same | |
| chamada escura "Antes de tratar, entender." com "Agende uma avaliação e saia sabendo o que acontece." e o botão dourado "Agendar avaliação" | same | |
| fio, rótulo "FONTES" dourado e a referência entre colchetes | same | nota: rótulo em peso mais leve e referência em corpo maior que na captura |
| seção "Continue lendo": título grande à esquerda e 3 cartões brancos (categoria dourada e título) em uma linha | same | relacionados do seed (dados de exemplo); nota: a seção ocupa a largura da página (x 60 a 1380), na captura fica mais estreita (x 130 a 1310) |
| rodapé escuro com logo e a linha de identificação | same | rodapé completo (AD-024, AD-025), cortado pelo pé da janela como na listagem |
| botão flutuante do WhatsApp | same | ausente na captura, presente na foto (AD-036, RF-01) |
