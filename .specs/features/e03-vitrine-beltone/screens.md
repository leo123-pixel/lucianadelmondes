# E3 Vitrine Beltone screens

**Verifier**: independent sub-agent (author != verifier)
**Round**: 2

Fotos da rodada 1 tiradas pelo sub-agente da rodada 1 em 2026-12-14, Chromium (Playwright) em janela de 1440 x 4269 (vitrine) e 1440 x 3485 (modelo), escala 1x, depois de `document.fonts.ready` e `networkidle`, sobre `pnpm build` e `pnpm start` com o Supabase local. `**Walked:** none`: as duas telas são o estado inicial da rota, sem interação.

Rodada 2: as duas fotos foram tiradas de novo por este sub-agente em 2026-12-14, pelo mesmo método (mesmo navegador, mesmas janelas, escala 1x, `networkidle` e `document.fonts.ready`, foto da janela e não da página inteira, sobre o build de produção com o Supabase local). Só as linhas `differs` da rodada 1 foram julgadas de novo, com a tabela `## Differences from the source` atual; as linhas `same` ficaram como estavam.

| Screen | Compared with | Verdict | Finding |
| --- | --- | --- | --- |
| `captures/vitrine.running.png` | `captures/vitrine.png` | diverges | 1 row differs |
| `captures/modelo.running.png` | `captures/modelo.png` | diverges | 2 rows differ |

### `captures/vitrine.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| header: logo à esquerda; menu A Clínica, Serviços, Aparelhos auditivos (atual, em ouro e sublinhado), Dúvidas, Blog, Contato; botão "Agendar avaliação" à direita | same | logotipo textual (AD-019) e botão "A+" (AD-018), aprovados |
| hero, coluna esquerda: breadcrumb "Início / Aparelhos auditivos" | same | |
| hero: título "Aparelhos auditivos Beltone" em duas linhas | same | maiúsculas cheias (AD-020) |
| hero: filete curto sob o título | same | nota: filete em ouro, na captura cinza |
| hero: parágrafo "Somos representante oficial Beltone em Campo Grande. Conheça a linha e venha experimentar: o modelo certo é escolhido a partir da sua avaliação auditiva.", com "representante oficial Beltone" em itálico ouro | same | |
| hero: em linha, botão cheio "Agende sua avaliação auditiva", botão de contorno "Falar no WhatsApp" e chip "[Selo oficial Beltone]" | same | |
| hero, coluna direita: moldura retangular de contorno fino e arco ouro saindo pela direita até o fim da seção | same | nota: a captura tem um ícone de imagem quebrada no canto da moldura; a página mostra a moldura vazia |
| chips de filtro em linha: Todos (atual, cheio em ouro), Discretos, Recarregáveis, Conectam ao celular, Perdas profundas | same | |
| grade de 4 colunas e 2 linhas, 8 cartões na ordem Envision, Commence, Serene, Achieve, Amaze, Rely, Boost Ultra, Boost Max S | same | |
| cartão: área de imagem no topo | same | fotos oficiais no lugar do marcador "[Foto oficial Beltone ...]" (AD-028) |
| cartão: rótulo em ouro (Lançamento, Compacto, Discreto, Ambientes ruidosos, Ajuste remoto, Essencial, Tecnologia avançada, Perdas profundas), nome, resumo e "Indicado para: ..." | same | textos iguais aos da captura; nota: nomes em maiúsculas quebram em duas linhas na primeira fileira |
| cartão: link "Quero conhecer →" no pé do cartão, na mesma altura em todos os cartões de uma fileira | same | rodada 2: o link fica no pé do cartão, na mesma altura nos quatro cartões de cada fileira |
| aviso sob a grade: "A indicação do aparelho depende da avaliação auditiva e da adaptação com a fonoaudióloga. Imagens e descrições: Beltone. [Confirmar com o distribuidor os modelos disponíveis na clínica.]" | same | nota: em duas linhas, na captura em uma |
| seção clara "Apps e acessórios", coluna esquerda: eyebrow "Apps e acessórios", título bronze "O aparelho conversa com o seu celular e a sua TV", parágrafo "Ajuste o som pelo app, receba ligações nos dois ouvidos e transmita a TV direto para o aparelho." | same | link "Ver apps e acessórios" sob o parágrafo, aprovado (AD-027) |
| seção "Apps e acessórios", coluna direita: 3 cartões brancos empilhados, Beltone HearMax, Tinnitus Calmer, Acessórios sem fio, cada um com nome e descrição | same | |
| seção "Como é a escolha": eyebrow, título "Ninguém escolhe aparelho pela vitrine. Começa pela sua história." e 4 colunas com filete no topo, numeral romano em ouro (I a IV), rótulo (Avaliação, Seleção, Adaptação, Acompanhamento) e texto | same | |
| CTA final: título centralizado "Venha conhecer os aparelhos de perto" e botão "Agende sua avaliação auditiva", fundo escuro com brilho radial e nenhum outro desenho | same | rodada 2: sem o arco; só o fundo escuro com brilho radial |
| rodapé: logo e linha "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga · (67) 99127-2015 · Política de privacidade" | same | rodapé completo, aprovado (AD-024, AD-025) |
| botão flutuante do WhatsApp (ausente na captura) | same | aprovado (AD-027) |
| a página inteira cabe na janela de 1440 x 4269, rodapé incluído | differs | rodada 2: a página mede 4779 px; o rodapé começa em 4265 e, na janela, só aparece o filete do topo dele; a linha de identificação (em 4699) fica fora; antes do rodapé o corpo está 289 px mais alto que na captura (rodapé da captura em 3976): nomes e títulos em maiúsculas com mais linhas, aviso em duas linhas, link de apps, logo Beltone numa linha própria sob os botões do hero |

### `captures/modelo.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| header: logo, menu com "Aparelhos auditivos" atual, botão "Agendar avaliação" | same | logotipo textual (AD-019) e "A+" (AD-018), aprovados |
| breadcrumb "Início / Aparelhos auditivos / Beltone Serene" acima da galeria | same | nota: na captura colado no topo da galeria, na página com mais folga |
| galeria: imagem principal grande à esquerda, cantos arredondados, avançando além da margem esquerda do conteúdo | same | foto oficial no lugar de "[Foto oficial Beltone Serene]" (AD-028) |
| galeria: 4 miniaturas em linha sob a imagem, a primeira com contorno ouro | same | miniaturas com fotos (AD-028) |
| arco ouro cruzando a galeria e a coluna direita | same | |
| coluna direita: chip "Discreto" cheio em ouro | same | |
| título "Beltone Serene" | same | maiúsculas cheias (AD-020) |
| parágrafo de abertura: "Aparelhos minúsculos para uma rotina barulhenta. Para quem quer ouvir as histórias da família sem que o aparelho chame atenção." | same | rodada 2: as duas frases, em três linhas |
| lista de recursos com traço à esquerda de cada item | same | 4 recursos tirados das fichas no lugar dos 3 marcadores (AD-028) |
| cores: três amostras circulares (bege, cinza, grafite) seguidas de "[cores conforme ficha]" | differs | rodada 2: três círculos vazios de contorno tracejado cinza, sem cor (nenhum bege, cinza ou grafite), seguidos de "[cores conforme ficha Beltone]"; o texto do marcador está coberto pelo AD-028, o desenho das amostras não está na tabela de diferenças |
| caixa com borda ouro: "A indicação do aparelho depende da avaliação auditiva e da adaptação com a fonoaudióloga." | same | |
| botões empilhados: "Agende sua avaliação auditiva" (cheio) e "Quero conhecer este aparelho" (contorno) | same | |
| seção clara, coluna esquerda: eyebrow "Para quem costuma ser indicado" e título bronze "Quem tem receio de o aparelho aparecer" | same | |
| seção clara, texto: marcador "[Texto educativo sobre o perfil de uso, revisado pela fonoaudióloga, sem prometer resultado.]" | same | rodada 2: o marcador da captura, "[Texto educativo sobre o perfil de uso, revisado pela fonoaudióloga, sem prometer resultado.]" |
| seção clara, coluna direita: ficha de 5 linhas com filetes, rótulo bronze à esquerda e valor à direita: Estilos, Bateria, Conexão, Apps, Grau de perda | same | valores das fichas (AD-028); Grau de perda segue como marcador |
| seção do formulário, coluna esquerda: eyebrow "Quer saber se é para você?", título "Deixe seu contato e falamos com você", linha "Sem compromisso. A conversa começa pela sua audição." | same | texto aprovado (AD-027) |
| cartão do formulário: Nome, WhatsApp, Aparelho de interesse preenchido com "Beltone Serene", caixa "Li e aceito a política de privacidade", botão "Quero conhecer este aparelho" em toda a largura | same | nota: o campo do aparelho é uma lista com seta; "política de privacidade" é link sublinhado em ouro |
| seção "Outros aparelhos Beltone": título | same | |
| "Outros aparelhos Beltone": modelos Beltone Envision, Beltone Amaze e Beltone Rely, com rótulo, nome, resumo e "Indicado para" | same | rodada 2: Beltone Envision, Beltone Rely e Beltone Commence, como a nova linha de `## Differences from the source` (AP-03 AC 9, AD-028) |
| "Outros aparelhos Beltone": três cartões de mesma largura, com área de imagem da mesma altura e textos alinhados | same | rodada 2: três cartões de 427 px, áreas de imagem da mesma altura, rótulos e nomes alinhados |
| "Outros aparelhos Beltone": link "Quero conhecer →" no pé de cada cartão, na mesma altura | same | rodada 2: os três links no pé dos cartões, na mesma altura |
| rodapé: logo e linha de identificação | same | rodapé completo, aprovado (AD-024, AD-025) |
| botão flutuante do WhatsApp (ausente na captura) | same | aprovado (AD-027) |
| a página inteira cabe na janela de 1440 x 3485, rodapé incluído | differs | rodada 2: a página mede 3906 px; o rodapé começa em 3392 e a janela corta seus títulos de coluna (em 3481); a linha de identificação (em 3826) fica fora; antes do rodapé o corpo está 200 px mais alto que na captura (rodapé da captura em 3192) |

Added by the orchestrator after round 2; the verdicts above are the screens sub-agent's and stay as written. On 2026-12-14 the user accepted the rows still marked `differs` (the page heights of the vitrine and the model page, and the empty color swatches until Luciana sends the colors), and asked for the Beltone seal on the button line, now done and covered by the e2e test "vitrine hero keeps the beltone seal on the button line": "Leonardo aceita sua recomendação para fechar o E3: coloque a logo Beltone na mesma linha dos botões e registre as alturas das páginas e as bolinhas de cor vazias como diferenças aceitas até a Luciana mandar as cores." (AD-030). The pictures `captures/*.running.png` were retaken by the orchestrator after that change.
